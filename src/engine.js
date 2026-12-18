// Animation engine: advances the single UTC timeline, choreographs the camera,
// renders the globe and positions HTML overlays. Sleeps when nothing changes.
import { store, actions } from "./store.js";
import { GlobeRenderer } from "./globe.js";
import { PEOPLE, handoffTimes, DAY } from "./sim.js";
import { DEMO_TIMING } from "./facts.js";
import { TOUR } from "./tour.js";

const BASE_RATE = 20; // simulated minutes per real second at 1×
let renderer = null, fx = null, canvas = null, stageEl = null;
let raf = 0, last = 0, lastPulseDraw = 0;
const cam = { yaw: 70, pitch: 18, R: 300, cx: 600, cy: 400, dim: 0, flat: false, lonC: 20 };
let phase = 0, hidden = false, layout = null;

export function attachCanvas(cv, stage, fxcv) {
  canvas = cv; stageEl = stage;
  renderer = cv ? new GlobeRenderer(cv) : null;
  fx = fxcv ? new GlobeRenderer(fxcv) : null;
  if (renderer && !renderer.ok) renderer = null;
  computeLayout(true);
  kick();
}
export const globeAvailable = () => !!renderer;
export function onResize() { if (renderer) renderer.resize(); if (fx) fx.resize(); computeLayout(true); kick(); }

export function computeLayout(snap) {
  if (!stageEl) return;
  const w = stageEl.clientWidth, h = stageEl.clientHeight;
  const st = store.get();
  const left = Math.max(230, Math.min(300, w * 0.2));
  const right = Math.max(300, Math.min(430, w * 0.28));
  const top = st.scene === 4 ? Math.max(128, h * 0.19) : Math.max(118, h * 0.17);
  const bottom = (st.scene === 4 ? Math.max(318, h * 0.4) : Math.max(124, h * 0.165)) + (st.tour.active ? 60 : 0);
  let L;
  if (st.scene === 0) L = { cx: w * 0.67, cy: h * 0.55, R: Math.min(w * 0.29, h * 0.42), dim: 0 };
  else if (st.scene === 1) L = { cx: w * 0.5, cy: h * 1.62, R: w * 0.9, dim: 0.82 };
  else if (st.scene === 5) L = { cx: w * 0.5, cy: h * 1.5, R: w * 0.8, dim: 0.86 };
  else {
    const x0 = left + 28, x1 = w - right - 28;
    const regionH = h - top - bottom;
    L = { cx: (x0 + x1) / 2, cy: top + regionH / 2 + 6, R: Math.max(120, Math.min((x1 - x0) / 2 * 0.9, regionH / 2 * 0.9)), dim: 0,
          flatW: Math.min((x1 - x0) * 0.98, regionH * 1.9) };
  }
  layout = { ...L, w, h, left, right, top, bottom };
  stageEl.style.setProperty("--globe-cx", L.cx + "px");
  stageEl.style.setProperty("--left-col", left + "px");
  stageEl.style.setProperty("--right-col", right + "px");
  stageEl.style.setProperty("--top-band", top + "px");
  stageEl.style.setProperty("--bottom-band", bottom + "px");
  cam.flatW = L.flatW || 0;
  if (snap) Object.assign(cam, { cx: L.cx, cy: L.cy, R: L.R, dim: L.dim });
}

let inFrame = false, wantNext = false;
export function kick() {
  if (inFrame) { wantNext = true; return; }
  if (raf || hidden) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

document.addEventListener("visibilitychange", () => {
  hidden = document.visibilityState === "hidden";
  if (!hidden) kick();
});
store.subscribe(() => kick());

let prevScene = -1, prevNonce = -1, prevTour = false;
let tourStepRun = -1;

function frame(now) {
  raf = 0;
  inFrame = true; wantNext = false;
  try { frameBody(now); } finally { inFrame = false; }
  if ((keepGoingOut || wantNext) && !hidden && !raf) raf = requestAnimationFrame(frame);
}
let keepGoingOut = false;
function frameBody(now) {
  const dtReal = Math.max(0, Math.min(0.1, (now - last) / 1000));
  last = now;
  let st = store.get();
  const reduced = st.reducedMotion;
  if (st.scene !== prevScene || st.nonce !== prevNonce || st.tour.active !== prevTour) { prevScene = st.scene; prevNonce = st.nonce; prevTour = st.tour.active; computeLayout(reduced); }

  let keepGoing = false;
  const patch = {};
  const paused = st.paused;

  // ── Guided tour ──
  if (st.tour.active) {
    if (tourStepRun !== st.tour.step) {
      tourStepRun = st.tour.step;
      const step = TOUR[st.tour.step];
      if (step && store.get().scene !== step.scene) actions.goScene(step.scene, { noAutoplay: true });
      step && step.run && step.run();
      st = store.get();
    }
    if (!paused) {
      const step = TOUR[st.tour.step];
      const elapsed = st.tour.elapsed + dtReal;
      if (step && elapsed >= step.dur) {
        if (st.tour.step + 1 < TOUR.length) patch.tour = { active: true, step: st.tour.step + 1, elapsed: 0 };
        else patch.tour = { active: false, step: 0, elapsed: 0 };
      } else patch.tour = { ...st.tour, elapsed };
      keepGoing = true;
    }
  } else tourStepRun = -1;

  // ── Scene 1 intro clock ──
  if (st.scene === 1 && st.s1.clock < 7 && !paused) {
    patch.s1 = { ...st.s1, clock: reduced ? 7 : st.s1.clock + dtReal };
    keepGoing = true;
  }

  // ── Timeline playback (scenes 2–4) ──
  const timeScene = st.scene >= 2 && st.scene <= 4;
  if (timeScene && st.playing && !paused) {
    keepGoing = true;
    if (st.hold > now) {
      // brief handoff hold — camera keeps settling
    } else {
      const hs = handoffTimes(st.people, st.shifts);
      let factor = 1;
      if (st.pauseAtHandoffs || st.segmentEnd != null) {
        const tail = st.model === "shared" ? DEMO_TIMING.signOutMinutes + DEMO_TIMING.cleanupMinutes + 4 : 3;
        for (const h of hs) {
          const d = ((st.t - h.t + DAY + 720) % DAY) - 720; // signed distance, minutes
          if (d > -5 && d < tail) { factor = st.model === "shared" ? 0.09 : 0.14; break; }
        }
      }
      const speed = st.speed * BASE_RATE * factor;
      let t0 = st.t, t1 = t0 + dtReal * speed;
      // handoff crossing
      for (const h of hs) {
        const hh = h.t === 0 ? DAY : h.t;
        if (t0 < hh && t1 >= hh) {
          patch.focusId = h.id;
          if (st.pauseAtHandoffs || st.segmentEnd != null) { patch.hold = now + (reduced ? 1500 : 2300); t1 = hh; }
          break;
        }
      }
      // segment end (prev/next handoff)
      if (st.segmentEnd != null) {
        const se = st.segmentEnd < t0 - 1 ? st.segmentEnd + DAY : st.segmentEnd;
        if (t1 >= se) { t1 = se; patch.playing = false; patch.segmentEnd = null; }
      }
      if (t1 >= DAY) t1 -= DAY;
      patch.t = t1;
    }
  }

  // Focus on whoever is over capacity, if anyone
  if (timeScene) {
    const sm = store.sim();
    const ex = Object.values(sm.users).find((u) => u.status === "exceeded");
    if (ex && !st.playing && st.focusId !== ex.id && st.adhocAt == null) patch.focusId = ex.id;
  }

  // Shared provisioning in flight
  const provisioning = st.model === "shared" && st.pool.some((p) => p.readyAt > now - 80);
  if (provisioning) keepGoing = true;

  if (Object.keys(patch).length || provisioning) { const w = wantNext; store.tick(Object.keys(patch).length ? patch : undefined); wantNext = w; }
  st = store.get();
  const sm = store.sim();

  // ── Camera ──
  if (layout) {
    const L = layout;
    let tYaw = cam.yaw, tPitch = cam.pitch;
    if (st.scene === 0) {
      if (!paused && !reduced) { tYaw = cam.yaw - dtReal * 3.2; keepGoing = true; }
      tPitch = 16;
    } else if (st.scene === 1 || st.scene === 5) {
      tYaw = 20; tPitch = 10;
    } else {
      const f = PEOPLE[st.focusId] || PEOPLE.mei;
      tYaw = f.lon + 14; tPitch = Math.max(-8, Math.min(30, f.lat * 0.55 + 6));
    }
    const k = reduced ? 1 : 1 - Math.exp(-dtReal * 2.0);
    const dy = ((tYaw - cam.yaw + 540) % 360) - 180;
    cam.yaw += st.scene === 0 ? dy : dy * k;
    cam.pitch += (tPitch - cam.pitch) * k;
    cam.cx += (L.cx - cam.cx) * k; cam.cy += (L.cy - cam.cy) * k; cam.R += (L.R - cam.R) * k; cam.dim += (L.dim - cam.dim) * k;
    const moving = Math.abs(dy) > 0.05 || Math.abs(tPitch - cam.pitch) > 0.05 || Math.abs(L.R - cam.R) > 0.5 || Math.abs(L.cx - cam.cx) > 0.5 || Math.abs(L.cy - cam.cy) > 0.5;
    if (moving && st.scene !== 0) keepGoing = true;
    cam.flat = st.view === "flat";
    const fp = PEOPLE[st.focusId] || PEOPLE.mei;
    cam.lonC += ((((st.scene >= 2 && st.scene <= 4 ? 0 : 20) - cam.lonC + 540) % 360) - 180) * k;
    void fp;
  }

  // Pulses on connection paths keep moving gently while not globally paused
  const hasArcs = st.scene >= 2 && st.scene <= 4 && sm.connected > 0;
  if (!paused && !reduced) phase += dtReal;
  let draw = true;
  if (!keepGoing && hasArcs && !paused && !reduced) {
    // idle: throttle pulse animation to ~24 fps
    if (now - lastPulseDraw < 40) draw = false;
    keepGoing = true;
  }
  if (draw) { lastPulseDraw = now; renderAll(st, sm); }
  keepGoingOut = keepGoing;
}

const markerOf = (id) => { const p = PEOPLE[id]; return { id, lat: p.lat, lon: p.lon, color: p.color }; };

function renderAll(st, sm) {
  if (!stageEl) return;
  const showGlobe = true;
  const timeScene = st.scene >= 2 && st.scene <= 4;
  const srect = stageEl.getBoundingClientRect();
  const arcs = [];
  const ms = [];
  if (timeScene || st.scene === 0) {
    for (const id of st.scene === 0 ? ["mei", "alex", "jordan"] : st.people) {
      const m = markerOf(id);
      const u = sm.users[id];
      const status = st.scene === 0 ? (id === "mei" ? "connected" : "off") : u?.status;
      ms.push({ ...m, active: status === "connected", warn: status === "exceeded" });
      if (!timeScene) continue;
      let pcId = null;
      if (status === "connected") pcId = u.pc;
      else if (status === "exceeded" || status === "queued") pcId = sm.model === "shared" ? (sm.pcs.find((p) => p.status === "cleaning" || p.status === "signingout")?.id || sm.pcs[0]?.id) : "pc-" + id;
      if (!pcId) continue;
      const el = stageEl.querySelector(`[data-pc="${pcId}"]`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const to = { x: r.left - srect.left + r.width * 0.5, y: r.top - srect.top + 2 };
      arcs.push({ lat: m.lat, lon: m.lon, color: m.color, to, state: status === "connected" ? "connected" : status === "exceeded" ? "exceeded" : "queued", reach: status === "exceeded" ? 0.6 : 1 });
    }
  }
  if (renderer && showGlobe) {
    renderer.render({ ...cam, light: st.theme === "light", t: st.t, phase, markers: ms, arcs: [], flat: cam.flat && timeScene });
  }
  if (fx) fx.renderArcs({ ...cam, light: st.theme === "light", phase, arcs, flat: cam.flat && timeScene });
  // Position globe pins (HTML)
  if (timeScene || st.scene === 0) {
    const pins = stageEl.querySelectorAll("[data-pin]");
    for (const el of pins) {
      const m = ms.find((x) => x.id === el.dataset.pin);
      if (!m || !m.screen || !renderer) { el.style.opacity = 0; continue; }
      const p = m.screen;
      const vis = cam.flat && timeScene ? 1 : Math.max(0, Math.min(1, (p.z - 0.05) * 4));
      el.style.opacity = vis;
      el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      el.style.zIndex = Math.round(p.z * 100);
      el.style.pointerEvents = vis > 0.5 ? "auto" : "none";
    }
  }
}
