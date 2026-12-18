import React, { useRef, useState } from "react";
import { useStore, actions, store } from "./store.js";
import { applyPalette, PEOPLE, localTime, localDate, localShiftLabel, shiftActive, handoffTimes, utcLabel, DAY, demandSeries } from "./sim.js";
import { CUSTOMER_LINES, MODELS, DEMO_TIMING, CLOUD_APP, DETAILS } from "./facts.js";

// ── Icons ────────────────────────────────────────────────────────────────────
const P = {
  play: "M8 5.5v13l11-6.5z", pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  next: "M6 6l8.5 6L6 18zM16 6h2.2v12H16z", prev: "M18 6l-8.5 6L18 18zM5.8 6H8v12H5.8z",
  restart: "M12 5a7 7 0 1 1-6.6 4.7l1.9.7A5 5 0 1 0 12 7v3L7.5 6 12 2z",
  full: "M4 9V4h5v2H6v3zM15 4h5v5h-2V6h-3zM20 15v5h-5v-2h3v-3zM9 20H4v-5h2v3h3z",
  notes: "M5 4h11l3 3v13H5zM8 9h8v1.6H8zM8 12.5h8v1.6H8zM8 16h5v1.6H8z",
  reset: "M12 4a8 8 0 1 1-7.7 10h2.1A6 6 0 1 0 12 6v3L7.5 5 12 1z",
  gear: "M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm8 2.3l-2-.4-.6-1.4 1.1-1.7-1.6-1.6-1.7 1.1-1.4-.6-.4-2h-2.2l-.4 2-1.4.6-1.7-1.1L6.1 7.3l1.1 1.7-.6 1.4-2 .4v2.2l2 .4.6 1.4-1.1 1.7 1.6 1.6 1.7-1.1 1.4.6.4 2h2.2l.4-2 1.4-.6 1.7 1.1 1.6-1.6-1.1-1.7.6-1.4 2-.4z",
  home: "M12 3l9 8h-2.5v9h-5v-6h-3v6h-5v-9H3z",
  plus: "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z", minus: "M5 11h14v2H5z",
  tour: "M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-2 5.5v9l7-4.5z",
  close: "M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6 10.6 12 5 6.4z",
  info: "M11 10h2v7h-2zM11 7h2v2h-2zM12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16z",
  link: "M10 14l4-4 1.4 1.4-4 4zM7 17a3 3 0 0 1 0-4.2l2.5-2.5 1.4 1.4-2.5 2.5a1 1 0 0 0 1.4 1.4l2.5-2.5 1.4 1.4-2.5 2.5A3 3 0 0 1 7 17zm6.1-10.9a3 3 0 0 1 4.2 4.2l-2.5 2.5-1.4-1.4 2.5-2.5a1 1 0 0 0-1.4-1.4l-2.5 2.5-1.4-1.4z",
  people: "M9 11a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm7 0a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM2 19c0-3.3 3.1-6 7-6s7 2.7 7 6zm15.5 0c0-1.9-.8-3.6-2.1-4.8 3 .2 6.6 1.9 6.6 4.8z",
  pc: "M3 5h18v11H3zM9 18h6v2H9z", bolt: "M13 2L4 14h6l-1 8 9-12h-6z",
};
export function Icon({ n, s = 18, ...r }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" {...r}><path d={P[n]} fill="currentColor" /></svg>;
}

// ── Status visuals (shape + label, never color alone) ───────────────────────
export const STATUS = {
  connected: { label: "Connected", glyph: "dot" },
  off: { label: "Signed out", glyph: "ring" },
  exceeded: { label: "Over planned capacity", glyph: "tri" },
  queued: { label: "Waiting for cleanup", glyph: "dotted" },
  signingout: { label: "Signing out", glyph: "out" },
  cleaning: { label: "Cleaning up", glyph: "sweep" },
  ready: { label: "Ready for next person", glyph: "check" },
  provisioning: { label: "Provisioning", glyph: "dash" },
  unprovisioned: { label: "Not provisioned", glyph: "dash" },
  "unprovisioned-active": { label: "Needs another license", glyph: "tri" },
  idle: { label: "Signed out", glyph: "ring" },
};
export function Glyph({ g, color, size = 12 }) {
  const s = size;
  const F = (c) => ({ fill: c }), S = (c, w) => ({ stroke: c, strokeWidth: w, fill: "none" });
  const c = color || "var(--g-idle)";
  if (g === "dot") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" style={F(color || "var(--g-ok)")} /><path d="M3.5 6.2l1.7 1.6 3.4-3.6" style={S("var(--g-on-ok)", 1.6)} /></svg>;
  if (g === "ring") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.4" style={S(c, 1.5)} /></svg>;
  if (g === "tri") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1l5.5 10h-11z" style={F("var(--warn)")} /><path d="M6 4.3v3.2M6 8.7v.9" style={S("#1d1300", 1.3)} /></svg>;
  if (g === "dotted") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.4" strokeDasharray="1.5 2" style={S(c, 1.5)} /></svg>;
  if (g === "sweep") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true" className="spin"><path d="M6 1.2a4.8 4.8 0 1 1-4.8 4.8" style={S("var(--cyan-2)", 1.6)} /><path d="M1 3.6l.2 2.6 2.5-.6" style={S("var(--cyan-2)", 1.3)} /></svg>;
  if (g === "out") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><path d="M5 2H2v8h3M5 6h6M8.5 3.5L11 6 8.5 8.5" style={S(color || "var(--cyan-2)", 1.4)} /></svg>;
  if (g === "check") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.8" style={S("var(--mint)", 1.3)} /><path d="M3.6 6.1l1.6 1.5 3.2-3.3" style={S("var(--mint)", 1.4)} /></svg>;
  if (g === "dash") return <svg width={s} height={s} viewBox="0 0 12 12" aria-hidden="true"><rect x="1.2" y="1.2" width="9.6" height="9.6" rx="2" strokeDasharray="2 1.6" style={S(c, 1.3)} /></svg>;
  return null;
}
export function StatusChip({ status, color, compact }) {
  const S = STATUS[status] || STATUS.off;
  const tone = status === "connected" ? "ok" : status === "exceeded" || status === "unprovisioned-active" ? "warn" : status === "cleaning" || status === "signingout" || status === "queued" ? "busy" : "idle";
  return (
    <span className={`chip chip-${tone} ${compact ? "chip-compact" : ""}`}>
      <Glyph g={S.glyph} color={status === "connected" ? color : undefined} />
      <span>{S.label}</span>
    </span>
  );
}

export function Legend() {
  return (
    <div className="legend" aria-label="Legend">
      <span><Glyph g="dot" /> Connected</span>
      <span><Glyph g="ring" /> Signed out</span>
      <span><Glyph g="sweep" /> Cleaning up</span>
      <span><Glyph g="tri" /> Planned capacity exceeded</span>
    </div>
  );
}

// ── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ id, size = 40, dim }) {
  const p = PEOPLE[id];
  const gid = `av-${id}-${p.color.slice(1)}`;
  return (
    <span className="avatar" style={{ width: size, height: size, "--c": p.color, opacity: dim ? 0.55 : 1 }}>
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.color} stopOpacity="0.95" /><stop offset="1" stopColor={p.color} stopOpacity="0.55" /></linearGradient>
        </defs>
        <circle cx="20" cy="20" r="19" style={{ fill: "var(--av-bg)" }} stroke={p.color} strokeOpacity="0.9" strokeWidth="1.5" />
        <circle cx="20" cy="15.5" r="6.2" fill={`url(#${gid})`} />
        <path d="M8.5 33.5c1.6-6.2 6.2-9.4 11.5-9.4s9.9 3.2 11.5 9.4A17.5 17.5 0 0 1 8.5 33.5z" fill={`url(#${gid})`} />
      </svg>
    </span>
  );
}

// ── Mini desktop (illustrative) ──────────────────────────────────────────────
export function MiniDesktop({ owner, fresh, user, big, files }) {
  const p = owner ? PEOPLE[owner] : null;
  const wp = fresh || !p ? ["#16407a", "#5aa6e8"] : p.wallpaper;
  const fl = files || (fresh || !p ? [] : p.files);
  return (
    <div className={`md ${big ? "md-big" : ""}`} style={{ "--w1": wp[0], "--w2": wp[1] }}>
      <div className="md-bloom" />
      {big && fl.length > 0 && (
        <div className="md-icons">
          {fl.map((f) => <div key={f} className="md-file"><span className="md-fi" />{big && <span className="md-fl">{f}</span>}</div>)}
        </div>
      )}
      {!big && fl.length > 0 && <div className="md-icons small">{fl.map((f) => <span key={f} className="md-fi" />)}</div>}
      {big && !fresh && (
        <div className="md-win"><div className="md-winbar" /><div className="md-winbody"><i /><i /><i style={{ width: "60%" }} /></div></div>
      )}
      {fresh && user && <div className="md-fresh">Fresh session · {PEOPLE[user].name}</div>}
      <div className="md-task"><span className="md-start" /><i /><i /><i /><i /></div>
    </div>
  );
}

// ── Cloud App window (illustrative) ─────────────────────────────────────────
export function AppWindow({ user, big }) {
  return (
    <div className={`appwin ${big ? "big" : ""}`}>
      <div className="appwin-bar"><span className="appwin-ic" /><b>{CLOUD_APP.name}</b>{big && <span className="appwin-badge">Cloud App</span>}<span className="appwin-ctl"><i /><i /><i /></span></div>
      <div className="appwin-body">
        <div className="appwin-search"><i />{big ? "Search orders" : ""}</div>
        <div className="appwin-rows">{[0, 1, 2, big ? 3 : -1].filter((x) => x >= 0).map((r) => <div key={r} className="appwin-row"><i /><i /><i /></div>)}</div>
      </div>
      {user && <div className="appwin-user">{PEOPLE[user].name}</div>}
    </div>
  );
}
// The device's own local desktop with one streamed app window on top.
export function LocalWithApp({ device, user }) {
  return (
    <div className={`localdesk ld-${device || "windows"}`}>
      <div className="ld-label">Device's own desktop</div>
      <AppWindow user={user} />
    </div>
  );
}
// Cloud side, apps-only experience: a shared Cloud PC hosting published apps.
export function AppHost({ user, big }) {
  return (
    <div className={`apphost ${big ? "big" : ""}`}>
      <div className="apphost-cap">{CLOUD_APP.experienceLabel}</div>
      <AppWindow user={user} big={big} />
    </div>
  );
}

// ── Live narration: one sentence about what is happening now ────────────────
export function narrate(st, sm) {
  const name = (id) => PEOPLE[id]?.name;
  const users = Object.values(sm.users);
  const conn = users.filter((u) => u.status === "connected").map((u) => u.id);
  const ex = users.filter((u) => u.status === "exceeded").map((u) => u.id);
  const queued = users.filter((u) => u.status === "queued").map((u) => u.id);
  const unprov = users.filter((u) => u.status === "unprovisioned-active" || u.status === "unprovisioned").map((u) => u.id);
  const lastOff = users.filter((u) => u.status === "off" && u.since != null).sort((a, b) => b.since - a.since)[0];
  const apps = sm.model === "shared" && st.sharedExp === "apps";
  if (ex.length) {
    const lead = conn.length ? `${conn.map(name).join(" and ")} ${conn.length > 1 ? "are" : "is"} connected; ` : "";
    return { warn: true, text: `${lead}${ex.map(name).join(" and ")} also need${ex.length > 1 ? "" : "s"} access. ${sm.demand} people, planned capacity ${sm.capacity} — ${sm.model === "shared" ? "add a licensed, provisioned shared Cloud PC" : "plan another Flex license"} to cover the peak.` };
  }
  if (sm.model === "dedicated" && unprov.length) return { warn: true, text: `${unprov.map(name).join(", ")} ${unprov.length > 1 ? "have" : "has"} access but no personal Cloud PC yet — ${sm.peopleCount} people need ${Math.ceil(sm.peopleCount / 3)} Flex licenses, because one license provisions up to 3.` };
  if (sm.model === "shared") {
    const busy = sm.pcs.find((p) => p.status === "cleaning" || p.status === "signingout");
    if (busy && queued.length) return { text: `${name(busy.lastUser)} signed out — local user data is being removed. ${queued.map(name).join(", ")} connect${queued.length > 1 ? "" : "s"} as soon as cleanup finishes.` };
    if (busy) return { text: `${name(busy.lastUser)} signed out — the shared Cloud PC removes local user data, then it's ready for the next person.` };
    if (sm.pcs.some((p) => p.status === "provisioning")) return { text: "A Flex license was added — the new shared Cloud PC is being provisioned before anyone can use it." };
    if (conn.length) return { text: apps ? `${conn.map(name).join(" and ")} ${conn.length > 1 ? "are" : "is"} using ${CLOUD_APP.name} as a Cloud App — just the app window, streamed from a shared Cloud PC.` : `${conn.map(name).join(" and ")} ${conn.length > 1 ? "are" : "is"} on a shared Cloud PC with a fresh workspace. The rest of the group can use it when it's free.` };
    return { text: "No one is connected — the shared Cloud PC is ready for whoever in the group needs it next." };
  }
  if (sm.model === "enterprise") {
    if (!conn.length) return { text: "No one is connected right now. Each person's Enterprise Cloud PC is waiting, exactly as they left it." };
    return { text: `${conn.length} connected, each on their own Enterprise-licensed Cloud PC — no shared connection pool to wait for.` };
  }
  if (conn.length === 1) {
    const prev = lastOff && lastOff.id !== conn[0] ? ` ${name(lastOff.id)} signed out earlier, and ${name(lastOff.id)}'s files stay on that personal Cloud PC.` : "";
    return { text: `${name(conn[0])} is connected to a personal Cloud PC, using the one Flex connection.${prev}` };
  }
  if (conn.length > 1) return { text: `${conn.map(name).join(" and ")} are connected — ${sm.capacity} Flex licenses cover ${sm.capacity} simultaneous connections.` };
  return { text: "No one is connected — every personal Cloud PC keeps its owner's files, and the Flex connection is free." };
}
export function Narration() {
  const n = useStore((s, m) => narrate(s, m));
  return (
    <div className={`narr ${n.warn ? "warn" : ""}`} aria-live="polite">
      <span className="narr-k">Now</span><span>{n.text}</span>
    </div>
  );
}

// ── Details for IT (sourced fact cards) ──────────────────────────────────────
export function DetailsButton() {
  const open = useStore((s) => s.detailsOpen);
  return <button className={`btn mini ${open ? "on" : ""}`} onClick={() => store.set({ detailsOpen: !open, compareOpen: false })} aria-pressed={open}><Icon n="info" s={14} /> Details for IT</button>;
}
export function DetailsPanel() {
  const { open, scene, model, exp } = useStore((s) => ({ open: s.detailsOpen, scene: s.scene, model: s.model, exp: s.sharedExp }));
  if (!open) return null;
  let cards = DETAILS[scene] || [];
  if (scene === 3) {
    const key = { enterprise: "Enterprise", dedicated: "Flex Dedicated", shared: "Flex Shared" }[model];
    cards = [...cards].sort((a, b) => (b.t === key || (exp === "apps" && model === "shared" && b.t.startsWith("Cloud Apps")) ? 1 : 0) - (a.t === key || (exp === "apps" && model === "shared" && a.t.startsWith("Cloud Apps")) ? 1 : 0));
  }
  return (
    <div className={`details scene-d${scene}`} role="dialog" aria-label="Details for IT">
      <div className="panel-h"><b>Details for IT</b><button className="x" onClick={() => store.set({ detailsOpen: false })} aria-label="Close details"><Icon n="close" /></button></div>
      <div className="details-grid">
        {cards.map((c) => (
          <div key={c.t} className="dcard"><b>{c.t}</b><p>{c.d}</p><span className="dsrc">{c.src}</span></div>
        ))}
      </div>
    </div>
  );
}

// ── People column ────────────────────────────────────────────────────────────
export function PeopleColumn({ compact }) {
  const { people, t, shifts, focusId } = useStore((s) => ({ people: s.people, t: Math.floor(s.t), shifts: s.shifts, focusId: s.focusId }));
  const users = useStore((s, m) => m.users);
  const dense = compact || people.length > 4;
  return (
    <div className={`people-col ${dense ? "dense" : ""}`} aria-label="Employees">
      {people.map((id) => {
        const p = PEOPLE[id], u = users[id] || { status: "off" };
        const on = shiftActive(shifts[id], t);
        return (
          <div key={id} className={`pcard ${u.status === "connected" ? "is-on" : ""} ${u.status === "exceeded" ? "is-warn" : ""} ${focusId === id ? "is-focus" : ""}`} style={{ "--c": p.color }}>
            <Avatar id={id} size={dense ? 32 : 40} />
            <div className="pcard-main">
              <div className="pcard-top"><b>{p.name}</b><span className="muted">{p.city}</span></div>
              <div className="pcard-time"><span className="clock">{localTime(p.tz, t)}</span><span className="muted small">{localDate(p.tz, t)}</span></div>
              {!dense && <div className={`shift ${on ? "on" : ""}`}><span className="shift-dot" />{on ? "On shift" : "Off shift"} · {localShiftLabel(id, shifts[id])}</div>}
              <StatusChip status={u.status} color={p.color} compact={dense} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Globe pins (positioned by the engine) ────────────────────────────────────
export function GlobePins({ ids }) {
  const users = useStore((s, m) => m.users);
  const list = ids || Object.keys(users);
  return (
    <div className="pins" aria-hidden="true">
      {list.map((id) => {
        const p = PEOPLE[id];
        const st = users[id]?.status;
        return (
          <div key={id} data-pin={id} className={`pin ${st === "connected" ? "on" : ""} ${st === "exceeded" ? "warn" : ""}`} style={{ "--c": p.color }}>
            <div className="pin-bubble"><Avatar id={id} size={26} /><span>{p.name}</span></div>
          </div>
        );
      })}
    </div>
  );
}

// ── Counters ─────────────────────────────────────────────────────────────────
export function Counters() {
  const m = useStore((s, sm) => ({ prov: sm.provisioningCount || 0, model: sm.model, people: sm.peopleCount, pcs: sm.pcCount, conn: sm.connected, lic: sm.licenses, type: sm.licenseType, cap: sm.capacity, ex: sm.exceeded, demand: sm.demand, scene: s.scene }));
  const pcKind = m.model === "shared" ? "shared" : "personal";
  return (
    <div className="counters" aria-live="polite">
      <div className="ctr"><span className="ctr-n" key={"p" + m.people}>{m.people}</span><span className="ctr-l">People with access</span></div>
      <div className="ctr"><span className="ctr-n" key={"c" + m.pcs}>{m.pcs}</span><span className="ctr-l">Cloud PCs provisioned <em>{m.prov ? `${pcKind} · +${m.prov} provisioning` : pcKind}</em></span></div>
      <div className={`ctr ${m.ex ? "ctr-warn" : ""}`}><span className="ctr-n" key={"n" + m.conn}>{m.conn}</span><span className="ctr-l">Connected now{m.ex ? <em className="warn-t"> · {m.demand} need access</em> : null}</span></div>
      <div className="lic">
        <span className="lic-n">{m.lic} ×</span>
        <span>{m.type === "Enterprise" ? `Windows 365 Enterprise license${m.lic > 1 ? "s" : ""}` : `Windows 365 Flex license${m.lic > 1 ? "s" : ""}`}</span>
        {m.model === "dedicated" && <span className="lic-sub">{m.cap} baseline concurrent connection{m.cap > 1 ? "s" : ""}</span>}
        {m.model === "shared" && <span className="lic-sub">1 license = 1 shared Cloud PC</span>}
        {m.model === "enterprise" && <span className="lic-sub">1 per person in this example</span>}
      </div>
    </div>
  );
}

// ── Capacity meter (one central meter) ───────────────────────────────────────
export function CapacityMeter() {
  const sm = useStore((s, m) => m);
  const { model, capacity, users, exceeded } = sm;
  const connected = Object.values(users).filter((u) => u.status === "connected");
  const over = Object.values(users).filter((u) => u.status === "exceeded");
  const slots = Array.from({ length: capacity }, (_, i) => connected[i] || null);
  const exp = useStore((s) => s.sharedExp);
  const title = model === "enterprise" ? "Personal licenses — no shared Flex pool" : model === "dedicated" ? "Flex connection capacity · baseline" : exp === "apps" ? "Cloud App sessions (= Flex licenses)" : "Shared Cloud PCs available to the group";
  return (
    <div className={`meter ${exceeded ? "meter-warn" : ""}`}>
      <div className="meter-h"><span>{title}</span><span className="meter-v">{connected.length} / {capacity}</span></div>
      <div className="meter-slots">
        {slots.map((u, i) => (
          <div key={i} className={`slot ${u ? "used" : ""}`} style={u ? { "--c": PEOPLE[u.id].color } : null}>
            {u ? <><Glyph g="dot" color={PEOPLE[u.id].color} /> {PEOPLE[u.id].name}</> : <span className="muted">Open</span>}
          </div>
        ))}
        {over.map((u) => (
          <div key={"o" + u.id} className="slot over"><Glyph g="tri" /> {PEOPLE[u.id].name}</div>
        ))}
      </div>
      {exceeded && <div className="meter-msg"><Glyph g="tri" /> Peak demand exceeds planned capacity</div>}
    </div>
  );
}

// ── Cloud PCs (Microsoft cloud cluster) ──────────────────────────────────────
export function CloudCluster() {
  const sm = useStore((s, m) => m);
  const st = useStore((s) => ({ people: s.people, model: s.model, exp: s.sharedExp }));
  const { model } = sm;
  const fx = MODELS[model];
  return (
    <div className={`cloud cloud-${model}`}>
      <div className={`pcs n${sm.pcs.length}`}>
        {model !== "shared" && sm.pcs.map((pc) => {
          const p = PEOPLE[pc.owner];
          const on = pc.status === "connected";
          const un = pc.status === "unprovisioned";
          return (
            <div key={pc.id} className={`pc ${on ? "on" : ""} ${un ? "un" : ""}`} style={{ "--c": p.color }}>
              <div className="pc-float" data-pc={pc.id}>
                {un ? <div className="pc-ghost"><Glyph g="dash" color="var(--warn)" size={16} /><span>Needs another Flex license</span></div>
                  : <MiniDesktop owner={pc.owner} />}
                {on && <div className="pc-live" />}
              </div>
              <div className="pc-label"><b>{p.name}'s Cloud PC</b>
                {un ? <StatusChip status={sm.users[pc.owner]?.status === "unprovisioned-active" ? "unprovisioned-active" : "unprovisioned"} compact /> : <StatusChip status={on ? "connected" : "off"} color={p.color} compact />}
              </div>
            </div>
          );
        })}
        {model === "shared" && sm.pcs.map((pc, i) => {
          const u = pc.user;
          const busy = pc.status === "signingout" || pc.status === "cleaning";
          return (
            <div key={pc.id} className={`pc shared ${pc.status}`} style={{ "--c": u ? PEOPLE[u].color : "#8fb8ff" }}>
              <div className="pc-float" data-pc={pc.id}>
                {pc.status === "provisioning" ? (
                  <div className="pc-ghost prov"><Glyph g="dash" color="var(--cyan-2)" size={16} />
                    <span>{pc.progress < 0.25 ? "Flex license added" : pc.progress < 0.85 ? "Provisioning shared Cloud PC…" : "Joining the group's pool"}</span>
                    <div className="bar"><i style={{ width: `${Math.round(pc.progress * 100)}%` }} /></div>
                  </div>
                ) : (
                  <>
                    {st.exp === "apps" ? <AppHost user={u} /> : <MiniDesktop fresh user={u} />}
                    {busy && (
                      <div className="pc-clean">
                        <Glyph g={pc.status === "cleaning" ? "sweep" : "out"} color="var(--cyan-2)" size={16} />
                        <span>{pc.status === "signingout" ? `${PEOPLE[pc.lastUser]?.name} signing out` : "Cleaning up · removing local user data"}</span>
                        <div className="bar"><i style={{ width: `${Math.round((pc.progress || 0) * 100)}%` }} /></div>
                      </div>
                    )}
                    {pc.status === "ready" && <div className="pc-ready"><Glyph g="check" size={16} /> Ready for the next person</div>}
                    {u && <div className="pc-live" />}
                  </>
                )}
              </div>
              <div className="pc-label"><b>Shared Cloud PC {i + 1}{st.exp === "apps" ? " · Cloud Apps" : ""}</b>
                <StatusChip status={pc.status === "connected" ? "connected" : pc.status} color={u ? PEOPLE[u].color : undefined} compact />
              </div>
            </div>
          );
        })}
      </div>
      <CapacityMeter />
      {model === "shared" && (
        <div className="group-row" aria-label="Assigned group">
          <span className="muted small">Assigned group · {st.people.length} people take turns</span>
          <div className="group-avs">{st.people.map((id) => <Avatar key={id} id={id} size={24} dim={sm.users[id]?.status !== "connected"} />)}</div>
        </div>
      )}
      <div className="cloud-h">
        <div><b>Microsoft cloud</b> <span className="muted">· {model === "shared" ? `${sm.pcCount} shared Cloud PC${sm.pcCount > 1 ? "s" : ""}${st.exp === "apps" ? ` publishing ${CLOUD_APP.name}` : ""}` : `${sm.pcCount} personal Cloud PC${sm.pcCount > 1 ? "s" : ""}`}</span></div>
        <div className="cloud-region">{CUSTOMER_LINES.hostingLabel}</div>
      </div>
      {model === "shared" && <div className="accel muted small">Sign-out and cleanup accelerated for this demo.</div>}
    </div>
  );
}

// ── Timeline / scrubber ──────────────────────────────────────────────────────
export function Timeline({ editable }) {
  const st = useStore((s) => ({ t: s.t, playing: s.playing, speed: s.speed, people: s.people, shifts: s.shifts, pah: s.pauseAtHandoffs, model: s.model, paused: s.paused }));
  const track = useRef(null);
  const hs = handoffTimes(st.people, st.shifts);
  const scrub = (e) => {
    const r = track.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    actions.setTime(x * DAY);
  };
  const onDown = (e) => {
    if (e.target.closest(".sbar")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    store.set({ playing: false });
    scrub(e);
  };
  return (
    <div className={`timeline ${editable ? "tl-edit" : ""}`}>
      <div className="tl-controls">
        <button className="btn icon" onClick={actions.restart} aria-label="Restart day" title="Restart at 00:00 UTC"><Icon n="restart" /></button>
        <button className="btn icon" onClick={() => actions.jumpHandoff(-1)} aria-label="Previous handoff" title="Previous handoff"><Icon n="prev" /></button>
        <button className="btn play" onClick={actions.togglePlay} aria-label={st.playing ? "Pause timeline" : "Play timeline"}><Icon n={st.playing ? "pause" : "play"} s={22} /></button>
        <button className="btn icon" onClick={() => actions.jumpHandoff(1)} aria-label="Next handoff" title="Next handoff"><Icon n="next" /></button>
        <div className="seg" role="group" aria-label="Playback speed">
          {[0.5, 1, 2, 4].map((v) => <button key={v} className={st.speed === v ? "on" : ""} onClick={() => actions.setSpeed(v)}>{v}×</button>)}
        </div>
        <div className="tl-now"><span className="muted small">Dec 17, 2026</span><b>{utcLabel(st.t)} UTC</b></div>
      </div>
      <div className="tl-track-wrap">
        <div className="tl-track" ref={track} onPointerDown={onDown} onPointerMove={(e) => e.buttons && !e.target.closest(".sbar") && scrub(e)}
          role="slider" aria-label="Time of day (UTC)" aria-valuemin={0} aria-valuemax={1440} aria-valuenow={Math.floor(st.t)} aria-valuetext={`${utcLabel(st.t)} UTC`} tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight") actions.setTime(st.t + 15); if (e.key === "ArrowLeft") actions.setTime(st.t - 15); }}>
          {editable ? <ShiftRows /> : (
            <div className="lanes">
              {st.people.map((id) => <Lane key={id} id={id} s={st.shifts[id]} />)}
            </div>
          )}
          {hs.map((h) => <div key={h.t} className="hmark" style={{ left: `${h.t / DAY * 100}%` }} title={`Handoff to ${PEOPLE[h.id].name}`} />)}
          <div className="playhead" style={{ left: `${st.t / DAY * 100}%` }} />
        </div>
        <div className="tl-hours">{[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => <span key={h} style={{ left: `${h / 24 * 100}%` }}>{String(h).padStart(2, "0")}:00</span>)}<em>UTC</em></div>
      </div>
      <div className="tl-side">
        <label className="toggle"><input type="checkbox" checked={st.pah} onChange={(e) => store.set({ pauseAtHandoffs: e.target.checked })} /> <span>Pause at handoffs</span></label>
        <Legend />
      </div>
    </div>
  );
}

function segs(s) {
  if (!s) return [];
  const a = ((s.start % DAY) + DAY) % DAY, b = a + s.dur;
  return b <= DAY ? [[a, b]] : [[a, DAY], [0, b - DAY]];
}
function Lane({ id, s }) {
  const p = PEOPLE[id];
  return (
    <div className="lane">
      {segs(s).map(([a, b], i) => <div key={i} className="lane-bar" style={{ left: `${a / DAY * 100}%`, width: `${(b - a) / DAY * 100}%`, "--c": p.color }}><span>{i === 0 ? p.name : ""}</span></div>)}
    </div>
  );
}

// Scene 4: draggable / button-adjustable shift bars + demand row
function ShiftRows() {
  const st = useStore((s) => ({ people: s.people, shifts: s.shifts }));
  const cap = useStore((s, m) => m.capacity);
  const series = demandSeries(st.people, st.shifts, 10);
  const maxD = Math.max(3, ...series);
  return (
    <div className="srows">
      {st.people.map((id) => <ShiftRow key={id} id={id} s={st.shifts[id]} />)}
      <div className="demand" aria-label="Simultaneous demand vs planned capacity">
        <span className="demand-l">People needing access at once</span>
        {series.map((d, i) => (
          <i key={i} className={d > cap ? "over" : ""} style={{ left: `${i / series.length * 100}%`, height: `${d / maxD * 100}%` }} />
        ))}
        <div className="capline" style={{ bottom: `${cap / maxD * 100}%` }}><span>Planned capacity {cap}</span></div>
      </div>
    </div>
  );
}
function ShiftRow({ id, s }) {
  const p = PEOPLE[id];
  const drag = useRef(null);
  const onDown = (e, mode) => {
    e.stopPropagation();
    const row = e.currentTarget.closest(".srow-track").getBoundingClientRect();
    drag.current = { mode, x0: e.clientX, s0: { ...s }, w: row.width };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    const d = drag.current; if (!d) return;
    const dm = Math.round(((e.clientX - d.x0) / d.w) * DAY / 30) * 30;
    let { start, dur } = d.s0;
    if (d.mode === "move") start = ((start + dm) % DAY + DAY) % DAY;
    if (d.mode === "end") dur = Math.max(60, Math.min(DAY - 60, dur + dm));
    if (d.mode === "start") { const nd = Math.max(60, Math.min(DAY - 60, dur - dm)); start = ((start + (dur - nd)) % DAY + DAY) % DAY; dur = nd; }
    if (start !== s.start || dur !== s.dur) actions.setShift(id, { start, dur });
  };
  const onUp = () => { drag.current = null; };
  const adj = (dd) => actions.setShift(id, { start: s.start, dur: Math.max(60, Math.min(DAY - 60, s.dur + dd)) });
  return (
    <div className="srow">
      <div className="srow-track">
        {segs(s).map(([a, b], i) => (
          <div key={i} className="sbar" style={{ left: `${a / DAY * 100}%`, width: `${(b - a) / DAY * 100}%`, "--c": p.color }}
            onPointerDown={(e) => onDown(e, "move")} onPointerMove={onMove} onPointerUp={onUp}>
            {i === 0 && <span className="h hs" onPointerDown={(e) => onDown(e, "start")} onPointerMove={onMove} onPointerUp={onUp} />}
            <span className="sbar-l">{i === 0 ? `${p.name} · ${localShiftLabel(id, s)} local` : ""}</span>
            {i === segs(s).length - 1 && <span className="h he" onPointerDown={(e) => onDown(e, "end")} onPointerMove={onMove} onPointerUp={onUp} />}
          </div>
        ))}
      </div>
      <div className="srow-btns">
        <button className="btn mini" onClick={() => adj(-60)} aria-label={`Shorten ${p.name}'s shift by one hour`}><Icon n="minus" s={14} /></button>
        <span className="muted small">{p.name} {Math.round(s.dur / 60)}h</span>
        <button className="btn mini" onClick={() => adj(60)} aria-label={`Extend ${p.name}'s shift by one hour`}><Icon n="plus" s={14} /></button>
      </div>
    </div>
  );
}

export function SceneHeader({ n, title, line, children }) {
  return (
    <div className="scene-head">
      <div className="kicker">Scene {n}</div>
      <h1>{title}</h1>
      {line && <p className="takeaway" aria-live="polite">{line}</p>}
      {children}
    </div>
  );
}

export function ModelSelector({ compact }) {
  const model = useStore((s) => s.model);
  const B = (id, label) => (
    <button className={`ms-b ${model === id ? "on" : ""}`} onClick={() => actions.setModel(id)} aria-pressed={model === id}>{label}</button>
  );
  return (
    <div className={`msel ${compact ? "compact" : ""}`} role="group" aria-label="Choose a model">
      <div className="ms-group ms-ent">{B("enterprise", "Enterprise")}</div>
      <div className="ms-group ms-flex">
        <span className="ms-cap">Windows 365 Flex</span>
        <div className="ms-pair">{B("dedicated", "Dedicated")}{B("shared", "Shared")}</div>
      </div>
    </div>
  );
}
