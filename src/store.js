import { useSyncExternalStore, useRef } from "react";
import { BASE_IDS, BASE_SHIFTS, OVERLAP_SHIFTS, PEOPLE, EXTRA_IDS, simulate, baselineDedicatedLicenses, handoffTimes, peakDemand, dedicatedMinLicenses, DAY } from "./sim.js";
import { DEMO_TIMING } from "./facts.js";

const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

let poolSeq = 1;
const newPool = (n) => Array.from({ length: n }, () => ({ id: "s" + poolSeq++, readyAt: 0, provStart: 0 }));

export const DEFAULT_WORKFORCE = () => [
  { id: "g1", name: "Office-based staff", people: 40, personal: "yes", pattern: "allday", peak: 38 },
  { id: "g2", name: "Rotating shift team", people: 30, personal: "yes", pattern: "shifts", peak: 10 },
  { id: "g3", name: "Seasonal task workers", people: 25, personal: "no", pattern: "brief", peak: 6 },
  { id: "g4", name: "Store associates (one app)", people: 60, personal: "apps", pattern: "brief", peak: 12 },
];

export function initialState(keep = {}) {
  return {
    scene: 0,
    t: 450, playing: false, speed: 1, pauseAtHandoffs: true,
    hold: 0, segmentEnd: null, lastHandoff: null,
    model: "dedicated",
    people: [...BASE_IDS],
    shifts: { ...BASE_SHIFTS },
    s4Shifts: { ...BASE_SHIFTS },
    licensesD: 1,
    pool: newPool(1),
    adhocAt: null,
    planned: false,
    focusId: "mei",
    sharedExp: "desktop",
    detailsOpen: false,
    compareOpen: false,
    explorerOpen: false,
    summaryOpen: false,
    presenterOpen: false,
    settingsOpen: false,
    paused: false,
    view: "globe",
    theme: "light",
    reducedMotion: reduced,
    tour: { active: false, step: 0, elapsed: 0 },
    s1: { device: "windows", clock: 0, exp: "desktop" },
    s5: { personal: null, pattern: null, peak: 3, people: 10, persona: null, workforce: DEFAULT_WORKFORCE() },
    toast: null,
    customer: "",
    nonce: 0,
    ...keep,
  };
}

// ── Minimal store ────────────────────────────────────────────────────────────
let state = initialState();
let sim = simulate(state, state.t);
const listeners = new Set();
let notifyQueued = false;
function emit() { for (const l of listeners) l(); }
export const store = {
  get: () => state,
  sim: () => sim,
  set(patch) {
    const next = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...next };
    sim = simulate(state, state.t);
    emit();
  },
  // Called by the engine each animation frame; recomputes the simulation.
  tick(patch) {
    if (patch) state = { ...state, ...patch };
    sim = simulate(state, state.t);
    emit();
  },
  subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
};
export const getState = store.get;

function shallowEq(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!Object.is(a[k], b[k])) return false;
  return true;
}
export function useStore(sel, eq = shallowEq) {
  const ref = useRef();
  const get = () => {
    const v = sel(state, sim);
    if (ref.current !== undefined && eq(ref.current, v)) return ref.current;
    ref.current = v;
    return v;
  };
  return useSyncExternalStore(store.subscribe, get, get);
}

// ── Actions ──────────────────────────────────────────────────────────────────
const s = () => state;

export const actions = {
  goScene(n, opts = {}) {
    const st = s();
    const patch = { scene: n, compareOpen: false, explorerOpen: false, summaryOpen: false, detailsOpen: false, segmentEnd: null, hold: 0 };
    if (n === 1) patch.s1 = { ...st.s1, clock: 0 };
    if (n === 2) {
      Object.assign(patch, {
        model: "dedicated", people: [...BASE_IDS], shifts: { ...BASE_SHIFTS }, licensesD: 1, adhocAt: null,
        planned: false, pool: newPool(1), t: 450, focusId: "mei", playing: !opts.noAutoplay,
      });
    }
    if (n === 3) {
      const people = st.scene === 3 ? st.people : [...BASE_IDS];
      Object.assign(patch, { shifts: { ...BASE_SHIFTS }, adhocAt: null, planned: false, people, playing: false });
      Object.assign(patch, modelReset(st.model === "enterprise" || st.model === "shared" || st.model === "dedicated" ? st.model : "dedicated", people));
      if (st.scene !== 3) { patch.t = 450; patch.focusId = "mei"; }
    }
    if (n === 4) {
      Object.assign(patch, { people: [...BASE_IDS], shifts: { ...st.s4Shifts }, adhocAt: null, playing: false });
      Object.assign(patch, modelReset(st.model, [...BASE_IDS]));
      patch.planned = false;
      if (st.scene !== 4) { patch.t = 1020; patch.focusId = "jordan"; }
    }
    if (n === 5) patch.playing = false;
    store.set(patch);
  },

  setSharedExp(v) { store.set({ sharedExp: v }); },
  setModel(model) {
    const st = s();
    const patch = { model, ...modelReset(model, st.people), adhocAt: null, planned: false, compareOpen: st.compareOpen };
    store.set(patch);
  },

  togglePlay() {
    const st = s();
    if (st.paused) { store.set({ paused: false, playing: true }); return; }
    store.set({ playing: !st.playing, segmentEnd: null, hold: 0 });
  },
  setPlaying(p) { store.set({ playing: p, segmentEnd: null }); },
  setTime(t) { store.set({ t: Math.max(0, Math.min(DAY - 0.01, t)), segmentEnd: null, hold: 0 }); },
  restart() { store.set({ t: 0, playing: true, segmentEnd: null, hold: 0, focusId: firstAt(0) }); },
  setSpeed(v) { store.set({ speed: v }); },

  jumpHandoff(dir) {
    const st = s();
    const hs = handoffTimes(st.people, st.shifts);
    if (!hs.length) return;
    const t = st.t;
    let target;
    // treat "current" handoff as the one whose segment we're in
    if (dir > 0) target = hs.find((h) => h.t > t + 0.5) || { ...hs[0], t: hs[0].t + DAY };
    else {
      const before = hs.filter((h) => h.t < t - 16);
      target = before.length ? before[before.length - 1] : { ...hs[hs.length - 1], t: hs[hs.length - 1].t - DAY };
    }
    const lead = 3;
    const tail = st.model === "shared" ? DEMO_TIMING.signOutMinutes + DEMO_TIMING.cleanupMinutes + 3 : 2;
    let start = target.t - lead, end = target.t + tail;
    const wrap = (x) => ((x % DAY) + DAY) % DAY;
    store.set({ t: wrap(start), segmentEnd: wrap(end), playing: true, hold: 0, focusId: target.id, lastHandoff: null });
  },

  addPerson() {
    const st = s();
    const next = EXTRA_IDS.find((id) => !st.people.includes(id));
    if (!next) return;
    const people = [...st.people, next];
    const patch = { people };
    if (st.model === "enterprise") Object.assign(patch, {});
    store.set(patch);
    const sm = store.sim();
    if (st.model === "dedicated" && sm.notProvisioned.includes(next)) {
      toast(`${PEOPLE[next].name} needs a personal Cloud PC — one Flex license provisions up to 3. Add a license to provision it.`);
    }
  },
  removePerson() {
    const st = s();
    if (st.people.length <= 3) return;
    const people = st.people.slice(0, -1);
    store.set({ people, ...modelReset(st.model, people), adhocAt: null });
  },
  addDedicatedLicense() { store.set({ licensesD: s().licensesD + 1, planned: true }); },

  connectEveryone() {
    const st = s();
    store.set({ adhocAt: st.adhocAt == null ? Math.floor(st.t) : null, playing: false });
  },

  // Scene 4
  introduceOverlap() {
    const st = s();
    const on = st.shifts.alex.dur === BASE_SHIFTS.alex.dur;
    const shifts = on ? { ...st.shifts, alex: { ...OVERLAP_SHIFTS.alex } } : { ...st.shifts, alex: { ...BASE_SHIFTS.alex } };
    store.set({ shifts, s4Shifts: shifts, ...modelReset(st.model, st.people), planned: false, t: on ? 1020 : st.t, focusId: on ? "jordan" : st.focusId, playing: false, segmentEnd: null });
  },
  setShift(id, sh) {
    const st = s();
    const shifts = { ...st.shifts, [id]: sh };
    store.set({ shifts, s4Shifts: st.scene === 4 ? shifts : st.s4Shifts, planned: false, ...modelReset(st.model, st.people) });
  },
  resetShifts() {
    const st = s();
    store.set({ shifts: { ...BASE_SHIFTS }, s4Shifts: { ...BASE_SHIFTS }, planned: false, ...modelReset(st.model, st.people) });
  },
  planForOverlap() {
    const st = s();
    const { peak } = peakDemand(st.people, st.shifts);
    if (st.model === "dedicated") {
      store.set({ licensesD: dedicatedMinLicenses(st.people.length, peak), planned: true });
    } else if (st.model === "shared") {
      const need = Math.max(peak, 1) - st.pool.length;
      if (need <= 0) { toast("The shared pool already covers peak demand."); return; }
      const now = performance.now();
      const dur = (st.reducedMotion ? 0.8 : DEMO_TIMING.provisionSeconds) * 1000;
      const add = Array.from({ length: need }, () => ({ id: "s" + poolSeq++, provStart: now, readyAt: now + dur }));
      store.set({ pool: [...st.pool, ...add], planned: true });
    } else {
      toast("Enterprise: each person already has their own license and Cloud PC.");
    }
  },

  togglePause() {
    const st = s();
    store.set({ paused: !st.paused, playing: st.paused ? st.playing : false });
  },

  reset() {
    const st = s();
    poolSeq = 1;
    const keep = { customer: st.customer, theme: st.theme, view: st.view, reducedMotion: st.reducedMotion, presenterOpen: st.presenterOpen };
    state = initialState({ ...keep, nonce: st.nonce + 1 });
    store.set({});
    if (st.scene > 0) actions.goScene(st.scene, { noAutoplay: true });
    toast("Demo reset to its starting state.");
  },
};

function firstAt(t) {
  const st = s();
  return st.people.find((id) => {
    const sh = st.shifts[id];
    return sh && ((t - sh.start) % DAY + DAY) % DAY < sh.dur;
  }) || st.focusId;
}

// Resets state that is incompatible with a model.
export function modelReset(model, people) {
  if (model === "enterprise") return { model, licensesD: baselineDedicatedLicenses(people.length), pool: newPool(1) };
  if (model === "dedicated") return { model, licensesD: baselineDedicatedLicenses(3), pool: newPool(1) };
  return { model, licensesD: baselineDedicatedLicenses(3), pool: newPool(1) };
}

let toastTimer;
export function toast(msg) {
  clearTimeout(toastTimer);
  store.set({ toast: msg });
  toastTimer = setTimeout(() => store.set({ toast: null }), 5200);
}
