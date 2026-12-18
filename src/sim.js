import { ENTITLEMENTS as E, DEMO_TIMING as T } from "./facts.js";

// ── Demo date & time zones ───────────────────────────────────────────────────
export const DEMO_DATE_UTC = Date.UTC(2026, 11, 17, 0, 0, 0); // Dec 17 2026 00:00 UTC
export const DAY = 1440;

// ── People (synthetic) ───────────────────────────────────────────────────────
export const PEOPLE = {
  mei:    { id: "mei", name: "Mei", city: "Singapore", tz: "Asia/Singapore", lat: 1.35, lon: 103.82, color: "#4CC2FF",
            wallpaper: ["#0b5cad", "#4cc2ff"], files: ["Q4 forecast.xlsx", "Supplier notes.docx"], base: true },
  alex:   { id: "alex", name: "Alex", city: "London", tz: "Europe/London", lat: 51.51, lon: -0.13, color: "#B79CFF",
            wallpaper: ["#4b2a9e", "#c7a8ff"], files: ["Claims review.pptx", "Team rota.xlsx"], base: true },
  jordan: { id: "jordan", name: "Jordan", city: "New York", tz: "America/New_York", lat: 40.71, lon: -74.01, color: "#5FE3B0",
            wallpaper: ["#0f6b55", "#64e6b5"], files: ["Client portfolio.xlsx", "Call script.docx"], base: true },
  priya:  { id: "priya", name: "Priya", city: "Mumbai", tz: "Asia/Kolkata", lat: 19.08, lon: 72.88, color: "#FF9EC4",
            wallpaper: ["#8a2350", "#ff9ec4"], files: ["Inspection log.xlsx"] },
  lucas:  { id: "lucas", name: "Lucas", city: "São Paulo", tz: "America/Sao_Paulo", lat: -23.55, lon: -46.63, color: "#9BE36A",
            wallpaper: ["#3a6b12", "#a8e67a"], files: ["Order queue.xlsx"] },
  sam:    { id: "sam", name: "Sam", city: "Sydney", tz: "Australia/Sydney", lat: -33.87, lon: 151.21, color: "#7FE7F2",
            wallpaper: ["#0e5f6b", "#86eef7"], files: ["Field report.docx"] },
};
// Accent colours per theme (Fluent palette in light, tints in dark).
const PALETTES = {
  light: { mei: "#0078D4", alex: "#8764B8", jordan: "#107C10", priya: "#C239B3", lucas: "#038387", sam: "#4F6BED" },
  dark:  { mei: "#4CC2FF", alex: "#B79CFF", jordan: "#6CCB5F", priya: "#FF9EC4", lucas: "#4FD1D9", sam: "#9BA8FF" },
};
let currentPalette = null;
export function applyPalette(theme) {
  if (currentPalette === theme) return;
  currentPalette = theme;
  const pal = PALETTES[theme] || PALETTES.dark;
  for (const id in pal) PEOPLE[id].color = pal[id];
}
export const BASE_IDS = ["mei", "alex", "jordan"];
export const EXTRA_IDS = ["priya", "lucas", "sam"];

// Illustrative shifts, in UTC minutes. [start, start+dur) — half-open, recurring daily.
export const BASE_SHIFTS = {
  mei:    { start: 0,    dur: 480 },  // 08:00–16:00 SGT
  alex:   { start: 480,  dur: 480 },  // 08:00–16:00 GMT
  jordan: { start: 960,  dur: 480 },  // 11:00–19:00 EST
  priya:  { start: 330,  dur: 120 },  // 11:00–13:00 IST — brief task, overlaps Mei
  lucas:  { start: 720,  dur: 120 },  // 09:00–11:00 BRT — brief task, overlaps Alex
  sam:    { start: 1320, dur: 120 },  // 09:00–11:00 AEDT (Dec 18) — brief task, overlaps Jordan
};
export const OVERLAP_SHIFTS = { ...BASE_SHIFTS, alex: { start: 480, dur: 600 } }; // Alex to 18:00 UTC

const mod = (a, n) => ((a % n) + n) % n;
export const shiftActive = (s, m) => s && s.dur > 0 && mod(m - s.start, DAY) < s.dur;

// ── Time formatting (derived from the single UTC timeline) ───────────────────
const fmtCache = {};
function fmt(tz, opts) {
  const k = tz + JSON.stringify(opts);
  return fmtCache[k] || (fmtCache[k] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...opts }));
}
export const dateAt = (t) => new Date(DEMO_DATE_UTC + Math.floor(t) * 60000);
export const localTime = (tz, t) => fmt(tz, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(dateAt(t));
export const localDate = (tz, t) => fmt(tz, { weekday: "short", day: "numeric", month: "short" }).format(dateAt(t));
export const utcLabel = (t) => {
  const m = mod(Math.floor(t), DAY);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const hhmm = (m) => utcLabel(m);
export function localShiftLabel(id, s) {
  const p = PEOPLE[id];
  const a = localTime(p.tz, s.start), b = localTime(p.tz, s.start + s.dur);
  return `${a}–${b === "00:00" ? "24:00" : b}`;
}
export function tzOffsetHours(tz, t) {
  const d = dateAt(t);
  const parts = fmt(tz, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const g = (ty) => +parts.find((x) => x.type === ty).value;
  const asUTC = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
  return Math.round((asUTC - d.getTime()) / 36e5 * 2) / 2;
}

// ── Capacity helpers ─────────────────────────────────────────────────────────
export function peakDemand(ids, shifts) {
  let peak = 0, at = 0;
  for (let m = 0; m < DAY; m++) {
    let c = 0;
    for (const id of ids) if (shiftActive(shifts[id], m)) c++;
    if (c > peak) { peak = c; at = m; }
  }
  return { peak, at };
}
export function demandSeries(ids, shifts, step = 10) {
  const out = [];
  for (let m = 0; m < DAY; m += step) {
    let c = 0;
    for (const id of ids) if (shiftActive(shifts[id], m)) c++;
    out.push(c);
  }
  return out;
}
export const dedicatedMinLicenses = (pcs, peak) => Math.max(Math.ceil(pcs / E.dedicatedPcsPerLicense), peak);
export const baselineDedicatedLicenses = (n) => Math.max(1, Math.ceil(n / E.dedicatedPcsPerLicense));
export function handoffTimes(ids, shifts) {
  const set = new Map();
  for (const id of ids) { const s = shifts[id]; if (!s) continue; const h = mod(s.start, DAY); if (!set.has(h)) set.set(h, id); }
  return [...set.entries()].sort((a, b) => a[0] - b[0]).map(([t, id]) => ({ t, id }));
}

// ── Core simulation (pure function of state + time) ──────────────────────────
// Replays one full day of minutes before `t` so state is consistent after any
// scrub, wrap past midnight, or model change. Cheap: ≤ 1440 × 6 steps.
export function simulate(st, t, nowReal = performance.now()) {
  const ids = st.people;
  const model = st.model;
  const shifts = st.shifts;
  const tEnd = Math.floor(t);
  const adhocAt = st.adhocAt;
  const isActive = (id, m) => shiftActive(shifts[id], m) || (adhocAt != null && m >= adhocAt && adhocAt <= tEnd);

  const users = {};
  for (const id of ids) users[id] = { id, status: "off", pc: null, since: null, req: null };

  if (model === "shared") {
    const pcs = st.pool.map((p, i) => ({
      id: p.id, idx: i, provisioning: p.readyAt > nowReal, readyAt: p.readyAt, provStart: p.provStart,
      status: p.readyAt > nowReal ? "provisioning" : "ready", user: null, lastUser: null, phaseStart: 0, phaseEnd: 0,
    }));
    const avail = pcs.filter((p) => !p.provisioning);
    const waiting = [];
    for (let m = tEnd - DAY + 1; m <= tEnd; m++) {
      for (const pc of avail) {
        if (pc.status === "signingout" && m >= pc.phaseEnd) { pc.status = "cleaning"; pc.phaseStart = m; pc.phaseEnd = m + T.cleanupMinutes; }
        else if (pc.status === "cleaning" && m >= pc.phaseEnd) { pc.status = "ready"; }
      }
      for (const id of ids) {
        const u = users[id], act = isActive(id, m);
        if (!act) {
          if (u.status === "connected") {
            const pc = avail.find((p) => p.user === id);
            pc.status = "signingout"; pc.lastUser = id; pc.user = null; pc.phaseStart = m; pc.phaseEnd = m + T.signOutMinutes;
            u.status = "off"; u.pc = null; u.since = m;
          } else if (u.status === "waiting") { u.status = "off"; waiting.splice(waiting.indexOf(id), 1); u.since = m; }
        } else if (u.status === "off") { u.status = "waiting"; u.req = m; waiting.push(id); }
      }
      while (waiting.length) {
        const pc = avail.find((p) => p.status === "ready");
        if (!pc) break;
        const id = waiting.shift();
        pc.status = "connected"; pc.user = id; pc.phaseStart = m;
        users[id].status = "connected"; users[id].pc = pc.id; users[id].since = m;
      }
    }
    const demand = ids.filter((id) => isActive(id, tEnd)).length;
    const capacity = avail.length;
    const exceeded = demand > capacity;
    for (const id of ids) if (users[id].status === "waiting") users[id].status = exceeded ? "exceeded" : "queued";
    for (const pc of pcs) {
      if (pc.status === "signingout" || pc.status === "cleaning") {
        const total = T.signOutMinutes + T.cleanupMinutes;
        const start = pc.status === "signingout" ? pc.phaseStart : pc.phaseStart - T.signOutMinutes;
        pc.progress = Math.min(1, Math.max(0, (t - start) / total));
      }
      if (pc.provisioning) pc.progress = Math.min(1, (nowReal - pc.provStart) / (pc.readyAt - pc.provStart));
    }
    return {
      model, users, pcs, demand, capacity, exceeded,
      connected: ids.filter((id) => users[id].status === "connected").length,
      peopleCount: ids.length, pcCount: avail.length, provisioningCount: pcs.length - avail.length,
      licenses: pcs.length, licenseType: "Flex", provisionedIds: ids, notProvisioned: [],
    };
  }

  // Personal models: Enterprise & Flex Dedicated
  const provisionedIds = model === "dedicated" ? ids.slice(0, st.licensesD * E.dedicatedPcsPerLicense) : ids.slice();
  const notProvisioned = ids.filter((id) => !provisionedIds.includes(id));
  const capacity = model === "enterprise" ? ids.length : st.licensesD * E.dedicatedConcurrentPerLicense;
  const connected = [];
  const waiting = [];
  for (let m = tEnd - DAY + 1; m <= tEnd; m++) {
    for (const id of provisionedIds) {
      const u = users[id], act = isActive(id, m);
      if (!act) {
        if (u.status === "connected") { connected.splice(connected.indexOf(id), 1); u.status = "off"; u.since = m; }
        else if (u.status === "waiting") { waiting.splice(waiting.indexOf(id), 1); u.status = "off"; u.since = m; }
      } else if (u.status === "off") { u.status = "waiting"; u.req = m; waiting.push(id); }
    }
    while (waiting.length && connected.length < capacity) {
      const id = waiting.shift();
      connected.push(id);
      users[id].status = "connected"; users[id].pc = "pc-" + id; users[id].since = m;
    }
  }
  for (const id of notProvisioned) users[id].status = isActive(id, tEnd) ? "unprovisioned-active" : "unprovisioned";
  const demand = provisionedIds.filter((id) => isActive(id, tEnd)).length;
  const exceeded = demand > capacity;
  for (const id of provisionedIds) if (users[id].status === "waiting") users[id].status = "exceeded";
  const pcs = ids.map((id) => ({
    id: "pc-" + id, owner: id, provisioned: provisionedIds.includes(id),
    status: !provisionedIds.includes(id) ? "unprovisioned" : users[id].status === "connected" ? "connected" : "idle",
    user: users[id].status === "connected" ? id : null,
  }));
  return {
    model, users, pcs, demand, capacity, exceeded,
    connected: connected.length, peopleCount: ids.length, pcCount: provisionedIds.length,
    licenses: model === "enterprise" ? ids.length : st.licensesD,
    licenseType: model === "enterprise" ? "Enterprise" : "Flex",
    provisionedIds, notProvisioned,
  };
}

// ── Discovery logic (Scene 5) ────────────────────────────────────────────────
export function fitFor(a) {
  const { personal, pattern } = a;
  const people = Math.max(1, a.people || 1);
  const peak = Math.min(people, Math.max(0, a.peak ?? 1));
  const r = { enterprise: "less", dedicated: "less", shared: "less", text: "", key: null };
  if (!personal || !pattern || personal === "unsure" || pattern === "unsure") {
    r.enterprise = r.dedicated = r.shared = "consider";
    r.text = "Understand how and when these people work before choosing — any of the three could fit.";
    r.key = "unknown";
    return r;
  }
  const allAtOnce = peak >= people && people > 1;
  if (personal === "yes") {
    if (pattern === "allday" || allAtOnce) {
      r.enterprise = "strong"; r.dedicated = pattern === "allday" ? "less" : "consider";
      r.text = pattern === "allday"
        ? "A personal desktop used through the day points to Enterprise: everyone can connect at once without sharing Flex capacity."
        : "Everyone needs to connect at the same time, so Flex capacity can't be shared across hours — compare Enterprise with Flex Dedicated.";
      r.key = "enterprise";
    } else {
      r.dedicated = "strong"; r.enterprise = "consider";
      r.text = `Personal desktops used at different times fit Flex Dedicated. Plan for the busiest overlap — at least ${dedicatedMinLicenses(people, peak)} Flex license${dedicatedMinLicenses(people, peak) > 1 ? "s" : ""} for ${people} ${people > 1 ? "people" : "person"} in this simplified example.`;
      r.key = "dedicated";
    }
  } else if (personal === "apps") {
    r.shared = "strong"; r.dedicated = "less"; r.enterprise = pattern === "allday" ? "consider" : "less";
    r.text = `Only one or two apps, not a desktop: Flex Shared with Cloud Apps streams just those apps. Plan ${peak} shared Cloud PC${peak === 1 ? "" : "s"} (one Flex license each) for the busiest time.`;
    r.key = "cloudapps";
  } else {
    if (pattern === "allday") {
      r.shared = "consider"; r.enterprise = "consider";
      r.text = "All-day use without personalization: compare Flex Shared (one person per shared Cloud PC at a time) with Enterprise.";
      r.key = "mixed";
    } else {
      r.shared = "strong"; r.dedicated = "consider";
      r.text = `Task-focused sessions without a personal desktop fit Flex Shared — as a full desktop, or as Cloud Apps if people only need specific apps. Plan ${peak} shared Cloud PC${peak === 1 ? "" : "s"} — one Flex license each — for the busiest time.`;
      r.key = "shared";
    }
  }
  return r;
}

export function plannedQuantities(model, people, peak) {
  if (model === "enterprise") return { licenses: people, pcs: people, label: "Enterprise licenses" };
  if (model === "dedicated") return { licenses: dedicatedMinLicenses(people, peak), pcs: people, label: "Flex licenses" };
  return { licenses: peak, pcs: peak, label: "Flex licenses" };
}
