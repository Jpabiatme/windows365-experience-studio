// Lightweight 3D globe on Canvas 2D (orthographic projection, depth shading,
// day/night lighting). No WebGL, textures or network required.
import { LAND_DOTS } from "./landdots.js";

const D2R = Math.PI / 180;
const N = LAND_DOTS.length / 2;
const DOTS = new Float32Array(N * 3);
for (let i = 0; i < N; i++) {
  const lon = LAND_DOTS[i * 2] / 10 * D2R, lat = LAND_DOTS[i * 2 + 1] / 10 * D2R;
  DOTS[i * 3] = Math.cos(lat) * Math.sin(lon);
  DOTS[i * 3 + 1] = Math.sin(lat);
  DOTS[i * 3 + 2] = Math.cos(lat) * Math.cos(lon);
}
const LON = new Float32Array(N), LAT = new Float32Array(N);
for (let i = 0; i < N; i++) { LON[i] = LAND_DOTS[i * 2] / 10; LAT[i] = LAND_DOTS[i * 2 + 1] / 10; }

const DARK = { atm: "76,194,255", atmA: 0.22, body: ["#16386a", "#0c2348", "#071630"], rim: "140,210,255", grid: "120,170,255", gridA: 0.07,
  lit: "168,226,255", dark: "92,130,200", darkA: 0.72, sun: "120,200,255", sunA: 0.09, flat: ["#0d2547", "#081a35"] };
const LIGHT = { atm: "0,120,212", atmA: 0.14, body: ["#ffffff", "#e6f0fb", "#cfe1f6"], rim: "0,120,212", grid: "0,90,160", gridA: 0.08,
  lit: "0,95,184", dark: "96,128,176", darkA: 0.75, sun: "255,255,255", sunA: 0.28, sizeK: 1.25, flat: ["#f3f8fd", "#e6f0fb"] };

export function sunPosition(tUtcMin) {
  // Dec 17: solar declination ≈ −23.3°. Subsolar longitude from UTC time (equation of time ≈ +4 min ignored).
  return { lat: -23.3, lon: -((tUtcMin / 60) - 12) * 15 };
}

export class GlobeRenderer {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext("2d");
    this.ok = !!this.ctx;
    this.dpr = 1;
    this.w = 0; this.h = 0;
    this.resize();
  }
  resize() {
    const r = this.c.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width; this.h = r.height;
    this.c.width = Math.round(r.width * this.dpr);
    this.c.height = Math.round(r.height * this.dpr);
  }

  // Project lat/lon to screen; returns {x,y,z} with z>0 on the visible side.
  project(lat, lon, cam) {
    if (cam.flat) {
      const W = cam.flatW || cam.R * 3.2, H = W / 2;
      let dl = lon - cam.lonC; dl = ((dl + 540) % 360) - 180;
      return { x: cam.cx + (dl / 180) * (W / 2), y: cam.cy - (lat / 90) * (H / 2), z: 1 };
    }
    const la = lat * D2R, lo = (lon - cam.yaw) * D2R;
    const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
    const p = cam.pitch * D2R, cp = Math.cos(p), sp = Math.sin(p);
    const y2 = y * cp - z * sp, z2 = y * sp + z * cp;
    return { x: cam.cx + cam.R * x, y: cam.cy - cam.R * y2, z: z2 };
  }

  render(o) {
    const { ctx } = this;
    if (!ctx) return;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    if (o.flat) this.renderFlat(o); else this.renderSphere(o);
  }

  renderSphere(o) {
    const { ctx } = this;
    const { cx, cy, R, yaw, pitch, dim = 0, light } = o;
    const P = light ? LIGHT : DARK;
    // Atmosphere
    const atm = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.28);
    atm.addColorStop(0, `rgba(${P.atm},${P.atmA * (1 - dim)})`);
    atm.addColorStop(0.35, `rgba(${P.atm},${P.atmA * 0.35 * (1 - dim)})`);
    atm.addColorStop(1, `rgba(${P.atm},0)`);
    ctx.fillStyle = atm;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2); ctx.fill();
    // Body
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    body.addColorStop(0, P.body[0]);
    body.addColorStop(0.55, P.body[1]);
    body.addColorStop(1, P.body[2]);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    // Rim light
    ctx.strokeStyle = `rgba(${P.rim},${0.35 * (1 - dim)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();

    // Graticule (very subtle)
    ctx.strokeStyle = `rgba(${P.grid},${P.gridA * (1 - dim)})`;
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) this.polyline((t) => ({ lat, lon: t }), -180, 180, 72, o);
    for (let lon = -180; lon < 180; lon += 30) this.polyline((t) => ({ lat: t, lon }), -85, 85, 40, o);

    // Sun vector in view space for day/night
    const sun = sunPosition(o.t ?? 720);
    const sv = this.viewVec(sun.lat, sun.lon, yaw, pitch);

    // Land dots, bucketed for batching
    const p = pitch * D2R, cp = Math.cos(p), sp = Math.sin(p);
    const yr = yaw * D2R, cyw = Math.cos(yr), syw = Math.sin(yr);
    const B = 10;
    const buckets = Array.from({ length: B * 2 }, () => []);
    for (let i = 0; i < N; i++) {
      const X = DOTS[i * 3], Y = DOTS[i * 3 + 1], Z = DOTS[i * 3 + 2];
      // rotate by -yaw around Y
      const x = X * cyw - Z * syw, z = X * syw + Z * cyw;
      const y2 = Y * cp - z * sp, z2 = Y * sp + z * cp;
      if (z2 < 0.02) continue;
      const day = x * sv.x + y2 * sv.y + z2 * sv.z; // cos of angle to sun
      const lit = day > 0.08 ? 1 : 0;
      const depth = Math.min(B - 1, Math.floor(z2 * B));
      buckets[lit * B + depth].push(cx + R * x, cy - R * y2);
    }
    const sz = Math.min(2.4, Math.max(1.3, R / 210)) * (P.sizeK || 1);
    for (let lit = 0; lit < 2; lit++) {
      for (let d = 0; d < B; d++) {
        const arr = buckets[lit * B + d];
        if (!arr.length) continue;
        const depth = (d + 0.5) / B;
        const a = Math.min(1, (0.18 + 0.82 * Math.pow(depth, 0.7)) * (light ? 1.15 : 1)) * (1 - dim * 0.75);
        ctx.fillStyle = lit ? `rgba(${P.lit},${a})` : `rgba(${P.dark},${a * P.darkA})`;
        const s = sz * (0.75 + 0.45 * depth);
        ctx.beginPath();
        for (let k = 0; k < arr.length; k += 2) ctx.rect(arr[k] - s / 2, arr[k + 1] - s / 2, s, s);
        ctx.fill();
      }
    }
    // Soft day-side glow (terminator hint)
    if (sv.z > -0.9) {
      const gx = cx + R * sv.x * 0.6, gy = cy - R * sv.y * 0.6;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, R * 1.1);
      g.addColorStop(0, `rgba(${P.sun},${P.sunA * (1 - dim)})`);
      g.addColorStop(1, `rgba(${P.sun},0)`);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore();
    }
    this.drawOverlays(o);
  }

  renderFlat(o) {
    const { ctx } = this;
    const cam = { ...o, flat: true };
    const W = o.flatW || o.R * 3.2, H = W / 2;
    const x0 = o.cx - W / 2, y0 = o.cy - H / 2;
    const P = o.light ? LIGHT : DARK;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + H);
    g.addColorStop(0, P.flat[0]); g.addColorStop(1, P.flat[1]);
    ctx.fillStyle = g;
    roundRect(ctx, x0, y0, W, H, 18); ctx.fill();
    ctx.strokeStyle = `rgba(${P.rim},0.35)`; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); roundRect(ctx, x0, y0, W, H, 18); ctx.clip();
    const sun = sunPosition(o.t ?? 720);
    const s = Math.max(1.4, W / 520);
    const sunv = vec(sun.lat, sun.lon);
    const pathsLit = new Path2D(), pathsDark = new Path2D();
    for (let i = 0; i < N; i++) {
      const pr = this.project(LAT[i], LON[i], cam);
      const dv = DOTS[i * 3] * sunv.x + DOTS[i * 3 + 1] * sunv.y + DOTS[i * 3 + 2] * sunv.z;
      (dv > 0.08 ? pathsLit : pathsDark).rect(pr.x - s / 2, pr.y - s / 2, s, s);
    }
    ctx.fillStyle = `rgba(${P.dark},0.55)`; ctx.fill(pathsDark);
    ctx.fillStyle = `rgba(${P.lit},0.9)`; ctx.fill(pathsLit);
    ctx.restore();
    this.drawOverlays(cam);
  }

  viewVec(lat, lon, yaw, pitch) {
    const v = vec(lat, lon);
    const yr = yaw * D2R, c = Math.cos(yr), s = Math.sin(yr);
    const x = v.x * c - v.z * s, z = v.x * s + v.z * c;
    const p = pitch * D2R;
    return { x, y: v.y * Math.cos(p) - z * Math.sin(p), z: v.y * Math.sin(p) + z * Math.cos(p) };
  }

  polyline(f, a, b, n, cam) {
    const { ctx } = this;
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i <= n; i++) {
      const q = f(a + (b - a) * i / n);
      const p = this.project(q.lat, q.lon, cam);
      if (p.z > 0) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
    }
    ctx.stroke();
  }

  // Connection paths only (drawn on the overlay canvas above the panels).
  renderArcs(o) {
    const { ctx } = this;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    for (const a of o.arcs || []) this.drawArc(a, o, o.phase || 0);
  }
  // City markers.
  drawOverlays(o) {
    const { ctx } = this;
    const phase = o.phase || 0;
    for (const m of o.markers || []) {
      const p = this.project(m.lat, m.lon, o);
      m.screen = p;
      if (p.z <= 0.0) continue;
      const vis = o.flat ? 1 : Math.min(1, p.z * 3);
      ctx.globalAlpha = vis;
      if (m.active) {
        const pr = (phase * 0.6) % 1;
        ctx.strokeStyle = hexA(m.color, 0.5 * (1 - pr));
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 6 + pr * 22, 0, Math.PI * 2); ctx.stroke();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26);
        g.addColorStop(0, hexA(m.color, 0.45)); g.addColorStop(1, hexA(m.color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = m.warn ? (o.light ? "#E8A400" : "#FFB547") : m.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, m.active ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  drawArc(a, o, phase) {
    const { ctx } = this;
    let p = this.project(a.lat, a.lon, o);
    if (!o.flat && p.z <= 0.02) {
      // City is behind the globe: start the path from the limb in its direction.
      const dx = p.x - o.cx, dy = p.y - o.cy, L = Math.hypot(dx, dy) || 1;
      p = { x: o.cx + dx / L * o.R * 1.0, y: o.cy + dy / L * o.R * 1.0, z: 0 };
    }
    const q = a.to;
    if (!q) return;
    const dxq = Math.abs(q.x - p.x);
    const mx = q.x - Math.max(60, dxq * 0.32), my = Math.min(p.y, q.y) - 34;
    const pt = (t) => ({ x: (1 - t) * (1 - t) * p.x + 2 * (1 - t) * t * mx + t * t * q.x, y: (1 - t) * (1 - t) * p.y + 2 * (1 - t) * t * my + t * t * q.y });
    const reach = a.reach ?? 1;
    const steps = 48;
    const draw = (w, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i <= steps * reach; i++) { const r = pt(i / steps); i ? ctx.lineTo(r.x, r.y) : ctx.moveTo(r.x, r.y); }
      ctx.stroke();
    };
    ctx.lineCap = "round";
    if (a.state === "connected") {
      draw(9, hexA(a.color, 0.10));
      draw(4, hexA(a.color, 0.22));
      draw(1.8, hexA(a.color, 0.95));
      // traveling light pulses (display stream)
      for (let k = 0; k < 3; k++) {
        const tt = (phase * 0.35 + k / 3) % 1;
        const r = pt(tt);
        const g = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 9);
        g.addColorStop(0, o.light ? hexA(a.color, 1) : "rgba(255,255,255,0.95)"); g.addColorStop(0.3, hexA(a.color, 0.8)); g.addColorStop(1, hexA(a.color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(r.x, r.y, 9, 0, Math.PI * 2); ctx.fill();
      }
    } else if (a.state === "exceeded") {
      ctx.setLineDash([6, 7]);
      ctx.lineDashOffset = -phase * 20;
      draw(2, o.light ? "rgba(232,164,0,0.95)" : "rgba(255,181,71,0.9)");
      ctx.setLineDash([]);
      const r = pt(reach);
      ctx.fillStyle = o.light ? "#E8A400" : "#FFB547";
      ctx.beginPath(); ctx.moveTo(r.x, r.y - 9); ctx.lineTo(r.x + 8, r.y + 6); ctx.lineTo(r.x - 8, r.y + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1a1200"; ctx.font = "bold 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("!", r.x, r.y + 4);
    } else if (a.state === "queued") {
      ctx.setLineDash([3, 8]);
      draw(1.6, hexA(a.color, 0.6));
      ctx.setLineDash([]);
    } else if (a.state === "fading") {
      draw(1.4, hexA(a.color, 0.25 * (a.alpha ?? 1)));
    }
  }
}

function vec(lat, lon) {
  const la = lat * D2R, lo = lon * D2R;
  return { x: Math.cos(la) * Math.sin(lo), y: Math.sin(la), z: Math.cos(la) * Math.cos(lo) };
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
