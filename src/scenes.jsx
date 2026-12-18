import React, { useLayoutEffect, useRef, useState } from "react";
import { useStore, actions, store } from "./store.js";
import { PEOPLE, peakDemand, fitFor, plannedQuantities, localTime, dedicatedMinLicenses, utcLabel } from "./sim.js";
import { CUSTOMER_LINES as CL, COMPARISON, MODELS, ASSUMPTIONS, CLOUD_APP } from "./facts.js";
import { Icon, Glyph, Avatar, MiniDesktop, AppHost, LocalWithApp, Narration, DetailsButton, DetailsPanel, PeopleColumn, GlobePins, Counters, CloudCluster, Timeline, SceneHeader, ModelSelector, StatusChip } from "./ui.jsx";
import { startTour } from "./tour.js";

// ── Opening ──────────────────────────────────────────────────────────────────
export function Opening() {
  const customer = useStore((s) => s.customer);
  return (
    <div className="opening">
      <GlobePins ids={["mei", "alex", "jordan"]} />
      <div className="op-text">
        <div className="kicker">Windows 365 Experience Studio</div>
        <h1 className="op-h">{CL.opening}</h1>
        {customer && <p className="op-for">Prepared for <b>{customer}</b></p>}
        <div className="op-actions">
          <button className="btn primary lg" onClick={() => actions.goScene(1)}>Begin <Icon n="play" /></button>
          <button className="btn ghost lg" onClick={startTour}><Icon n="tour" /> Guided tour · 5 min</button>
        </div>
        <div className="op-jump">
          {[["1", "Meet your Cloud PC"], ["2", "Follow the working day"], ["3", "Change the model"], ["4", "When shifts overlap"], ["5", "Find the fit"]].map(([n, l]) => (
            <button key={n} className="op-link" onClick={() => actions.goScene(+n)}><span>{n}</span>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Scene 1 ──────────────────────────────────────────────────────────────────
const DEVICES = { windows: "Windows laptop", mac: "Mac", tablet: "Tablet" };
export function Scene1() {
  const { device, clock, exp } = useStore((s) => ({ device: s.s1.device, clock: s.s1.clock, exp: s.s1.exp || "desktop" }));
  const apps = exp === "app";
  const setS1 = (p) => store.set({ s1: { ...store.get().s1, ...p } });
  const stage = clock < 1.4 ? 0 : clock < 2.8 ? 1 : clock < 4.2 ? 2 : 3;
  const worldRef = useRef(null);
  const [geo, setGeo] = useState({ w: 1000, h: 600, d: "M0 0" });
  useLayoutEffect(() => {
    const el = worldRef.current; if (!el) return;
    const measure = () => {
      const off = (n) => { let x = 0, y = 0; while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y }; };
      const scr = el.querySelector(".dev-screen"), cpc = el.querySelector(".s1-cpc");
      if (!scr || !cpc) return;
      const a = off(scr), b = off(cpc);
      const x0 = a.x + scr.offsetWidth * 0.82, y0 = a.y + 4;
      const x1 = b.x + 4, y1 = b.y + cpc.offsetHeight * 0.55;
      const d = `M${x0} ${y0} C ${x0 + (x1 - x0) * 0.15} ${y0 - 150}, ${x1 - (x1 - x0) * 0.35} ${y1 - 70}, ${x1} ${y1}`;
      setGeo({ w: el.offsetWidth, h: el.offsetHeight, d });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    const t = setTimeout(measure, 700);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [device, exp]);
  return (
    <div className={`s1 st${stage}`}>
      <SceneHeader n={1} title="Meet your Cloud PC" line={stage >= 3 ? (apps ? CL.scene1apps : CL.scene1) : "\u00a0"} />
      <div className="s1-world" ref={worldRef}>
        <svg className="s1-path" viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
          <defs>
            <linearGradient id="s1g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#4CC2FF" /><stop offset="1" stopColor="#9fd8ff" /></linearGradient>
          </defs>
          <path d={geo.d} className="s1-p-glow" />
          <path d={geo.d} className="s1-p-core" pathLength="1" />
          <path d={geo.d} className="s1-p-flow" />
        </svg>
        <div className="s1-cloud">
          <div className="s1-cloud-glow" />
          <div className="s1-cloud-cap"><Icon n="pc" s={14} /> Runs in the Microsoft cloud</div>
          <div className="s1-cpc" key={exp}>
            {apps ? <AppHost big /> : <MiniDesktop owner="mei" big />}
          </div>
          {apps ? (
            <div className="s1-cpc-label">
              <b>{CLOUD_APP.name} · a Cloud App</b>
              <span>Runs on a shared Cloud PC (Windows 365 Flex, Shared mode) — only the app window is streamed</span>
              <span className="id-chip">Opened from Windows App</span>
            </div>
          ) : (
            <div className="s1-cpc-label">
              <b>Mei's Cloud PC</b>
              <span>Her Windows desktop, apps, files and settings</span>
              <span className="id-chip">Same Cloud PC on every device</span>
            </div>
          )}
        </div>
        <div className="s1-person">
          <svg className="s1-bust" viewBox="0 0 120 120" aria-hidden="true">
            <defs><linearGradient id="bust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4CC2FF" stopOpacity=".9" /><stop offset="1" stopColor="#4CC2FF" stopOpacity=".35" /></linearGradient></defs>
            <circle cx="60" cy="38" r="20" fill="url(#bust)" />
            <path d="M18 118c4-30 20-46 42-46s38 16 42 46z" fill="url(#bust)" />
          </svg>
          <div className={`dev dev-${device}`} key={device}>
            <div className="dev-screen">
              <div className="dev-stream">{apps ? <LocalWithApp device={device} /> : <MiniDesktop owner="mei" />}</div>
            </div>
            <div className="dev-base" />
          </div>
          <div className="s1-endpoint">
            <b>Endpoint · {DEVICES[device]}</b>
            <span>The device in front of Mei</span>
          </div>
        </div>
        <div className="s1-stream-label">{apps ? "App window streamed to the device" : "Desktop streamed to the device"} · keyboard and mouse sent back</div>
      </div>
      <div className="s1-controls">
        <div className="seg lg" role="group" aria-label="Access device">
          {Object.entries(DEVICES).map(([k, v]) => <button key={k} className={device === k ? "on" : ""} onClick={() => setS1({ device: k, clock: Math.max(clock, 7) })}>{v}</button>)}
        </div>
        <div className="seg lg" role="group" aria-label="What is streamed">
          {[["desktop", "Full desktop"], ["app", "Cloud Apps"]].map(([k, v]) => <button key={k} className={exp === k ? "on" : ""} onClick={() => setS1({ exp: k, clock: Math.max(clock, 7) })}>{v}</button>)}
        </div>
        <button className="btn ghost" onClick={() => setS1({ clock: 0 })}><Icon n="restart" /> Replay</button>
        <DetailsButton />
        <button className="btn primary" onClick={() => actions.goScene(2)}>Follow the working day <Icon n="next" /></button>
      </div>
      <DetailsPanel />
      <div className="s1-notes"><span><Icon n="info" s={14} /> {CL.clientNote}</span><span>{CL.previewNote}</span></div>
    </div>
  );
}

// ── Shared world layout for scenes 2–4 ───────────────────────────────────────
function World({ children, editable, toolbar, note, noNote }) {
  return (
    <div className="world">
      {!noNote && <div className="globe-note"><span>{CL.hostingLabel}</span>{note && <span className="gn2"><Icon n="info" s={13} /> {note}</span>}</div>}
      <GlobePins />
      <PeopleColumn compact={editable} />
      <div className="right-col"><Counters /><CloudCluster /></div>
      {children}
      <DetailsPanel />
      <div className="bottom-band">{toolbar}<Narration /><Timeline editable={editable} /></div>
    </div>
  );
}

export function Scene2() {
  return (
    <World>
      <SceneHeader n={2} title="Follow the working day" line={CL.scene2}>
        <div className="head-chips"><span className="tag">Flex Dedicated</span><span className="tag subtle">{CL.simplified}</span><span className="tag subtle">Illustrative shifts</span><DetailsButton /></div>
      </SceneHeader>
    </World>
  );
}

export function Scene3() {
  const st = useStore((s) => ({ model: s.model, people: s.people.length, adhoc: s.adhocAt != null, compare: s.compareOpen, exp: s.sharedExp }));
  const un = useStore((s, m) => m.notProvisioned.length);
  const line = st.model === "shared" && st.exp === "apps" ? CLOUD_APP.tagline : MODELS[st.model].tagline;
  return (
    <World noNote>
      <SceneHeader n={3} title="Change the model" line={line}>
        <div className="head-chips"><span className="tag subtle">{CL.simplified}</span><DetailsButton /></div>
      </SceneHeader>
      <div className="s3-bar">
        <ModelSelector />
        {st.model === "shared" && (
          <div className="seg" role="group" aria-label="Shared experience">
            {[["desktop", "Full desktop"], ["apps", "Cloud Apps"]].map(([k, v]) => <button key={k} className={st.exp === k ? "on" : ""} onClick={() => actions.setSharedExp(k)} aria-pressed={st.exp === k}>{v}</button>)}
          </div>
        )}
        <div className="s3-actions">
          <button className={`btn ${st.adhoc ? "on" : ""}`} onClick={actions.connectEveryone} aria-pressed={st.adhoc}><Icon n="bolt" s={16} /> {st.adhoc ? "Back to the schedule" : "Everyone connects now"}</button>
          <button className="btn" onClick={actions.addPerson} disabled={st.people >= 6}><Icon n="plus" s={16} /> Add person</button>
          {st.people > 3 && <button className="btn" onClick={actions.removePerson}><Icon n="minus" s={16} /> Remove</button>}
          {st.model === "dedicated" && un > 0 && <button className="btn warn" onClick={actions.addDedicatedLicense}><Icon n="plus" s={16} /> Add a Flex license</button>}
          <button className={`btn ${st.compare ? "on" : ""}`} onClick={() => store.set({ compareOpen: !st.compare })} aria-pressed={st.compare}>Show the difference</button>
        </div>
      </div>
      {st.compare && <Compare />}
    </World>
  );
}

function Compare() {
  const model = useStore((s) => s.model);
  return (
    <div className="compare" role="dialog" aria-label="Comparison">
      <button className="x" onClick={() => store.set({ compareOpen: false })} aria-label="Close comparison"><Icon n="close" /></button>
      <table>
        <thead>
          <tr><th /><th rowSpan={2} className={model === "enterprise" ? "hl" : ""}>Enterprise</th><th colSpan={2} className="flexcap">Windows 365 Flex</th></tr>
          <tr><th /><th className={model === "dedicated" ? "hl" : ""}>Dedicated</th><th className={model === "shared" ? "hl" : ""}>Shared</th></tr>
        </thead>
        <tbody>
          {COMPARISON.map((r) => (
            <tr key={r.row}><th>{r.row}</th><td className={model === "enterprise" ? "hl" : ""}>{r.enterprise}</td><td className={model === "dedicated" ? "hl" : ""}>{r.dedicated}</td><td className={model === "shared" ? "hl" : ""}>{r.shared}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="muted small">{CL.simplified}. Same Cloud PC size, one tenant.</div>
    </div>
  );
}

export function Scene4() {
  const st = useStore((s) => ({ model: s.model, alexDur: s.shifts.alex.dur, planned: s.planned }));
  const sm = useStore((s, m) => ({ ex: m.exceeded, cap: m.capacity }));
  const peak = useStore((s) => peakDemand(s.people, s.shifts));
  const overlap = st.alexDur !== 480;
  let line = CL.scene4;
  if (sm.ex) line = "Two people need access at the same time — planned capacity is one.";
  return (
    <World editable note="Different time zones don't guarantee different working hours — schedules decide." toolbar={
      <div className="s4-bar">
        <button className={`btn ${overlap ? "on" : "primary"}`} onClick={actions.introduceOverlap} aria-pressed={overlap}>{overlap ? "Remove overlap" : "Introduce overlap"}</button>
        <button className="btn primary" onClick={actions.planForOverlap} disabled={st.model === "enterprise"}>Plan for the overlap</button>
        <span className="s4-sep" />
        <span className="muted small">Compare</span>
        <ModelSelector compact />
        <button className="btn ghost" onClick={actions.resetShifts}>Reset shifts</button>
        <div className="s4-peak">
          <span>Peak simultaneous demand <b className={peak.peak > sm.cap ? "warn-t" : ""}>{peak.peak}</b> <span className="muted">at {utcLabel(peak.at)} UTC</span></span>
          <span>Planned capacity <b>{sm.cap}</b></span>
        </div>
      </div>}>
      <SceneHeader n={4} title="What happens when shifts overlap?" line={line}>
        <div className="head-chips"><span className="tag subtle">{CL.simplified}</span><span className="tag subtle">Excludes the temporary concurrency buffer</span><DetailsButton /></div>
      </SceneHeader>
    </World>
  );
}

// ── Scene 5 ──────────────────────────────────────────────────────────────────
const PERSONAS = [
  { id: "office", label: "Full-day personal desktop", d: "Uses a personal desktop throughout the day", a: { personal: "yes", pattern: "allday", people: 10, peak: 9 } },
  { id: "shift", label: "Rotating shift worker", d: "Needs a personalized desktop, works in shifts", a: { personal: "yes", pattern: "shifts", people: 12, peak: 4 } },
  { id: "task", label: "Brief task access", d: "Briefly uses a task application", a: { personal: "no", pattern: "brief", people: 20, peak: 5 } },
  { id: "apps", label: "App-only access", d: "Needs one business app, not a whole desktop", a: { personal: "apps", pattern: "brief", people: 30, peak: 6 } },
  { id: "contractor", label: "Contractor", d: "Access pattern must be understood first", a: { personal: "unsure", pattern: "unsure", people: 8, peak: 3 } },
];
const Q1 = [["yes", "Yes, their own"], ["no", "No, a clean session is fine"], ["apps", "No, just one or two apps"], ["unsure", "Not sure yet"]];
const Q2 = [["allday", "Throughout the day"], ["shifts", "During shifts"], ["brief", "For brief tasks"], ["unsure", "Not sure yet"]];
const FITL = { strong: "Strong fit", consider: "Consider", less: "Less likely" };

export function Scene5() {
  const s5 = useStore((s) => s.s5);
  const { summary, explorer } = useStore((s) => ({ summary: s.summaryOpen, explorer: s.explorerOpen }));
  const set = (p) => store.set({ s5: { ...store.get().s5, ...p } });
  const fit = fitFor(s5);
  return (
    <div className="s5">
      <SceneHeader n={5} title="Find the fit for your people" line={summary ? null : "Answer three questions. Job titles don't decide the model — the work does."}>
        {!summary && <div className="head-chips"><DetailsButton /></div>}
      </SceneHeader>
      <DetailsPanel />
      <div className="s5-grid">
        <div className="panel s5-q">
          <div className="personas">
            {PERSONAS.map((p) => (
              <button key={p.id} className={`persona ${s5.persona === p.id ? "on" : ""}`} onClick={() => set({ persona: p.id, ...p.a })}>
                <b>{p.label}</b><span>{p.d}</span>
              </button>
            ))}
          </div>
          <Q n={1} q="Does each person need their own personalized Windows environment?">
            {Q1.map(([v, l]) => <Opt key={v} on={s5.personal === v} onClick={() => set({ personal: v, persona: null })}>{l}</Opt>)}
          </Q>
          <Q n={2} q="Is access needed throughout the day, during shifts, or for brief tasks?">
            {Q2.map(([v, l]) => <Opt key={v} on={s5.pattern === v} onClick={() => set({ pattern: v, persona: null })}>{l}</Opt>)}
          </Q>
          <Q n={3} q="How many people need to connect at the busiest time?">
            <Stepper label="At the busiest time" value={s5.peak} min={0} max={s5.people} onChange={(v) => set({ peak: v })} />
            <Stepper label="People in this group" value={s5.people} min={1} max={500} onChange={(v) => set({ people: v, peak: Math.min(s5.peak, v) })} />
          </Q>
        </div>
        <div className="s5-fit">
          <div className="fit-cards">
            <FitCard id="enterprise" level={fit.enterprise} />
            <div className="fit-flex">
              <div className="fit-flex-cap">Windows 365 Flex</div>
              <div className="fit-pair"><FitCard id="dedicated" level={fit.dedicated} /><FitCard id="shared" level={fit.shared} /></div>
            </div>
          </div>
          <p className="fit-text" aria-live="polite">{s5.personal && s5.pattern ? fit.text : "Pick a persona or answer the questions to see which options fit."}</p>
          <div className="fit-actions">
            <button className="btn" onClick={() => store.set({ explorerOpen: true })}>Capacity explorer</button>
            <button className="btn primary" onClick={() => store.set({ summaryOpen: true })}>Show the summary</button>
          </div>
        </div>
        <Workforce />
      </div>
      {explorer && <Explorer />}
      {summary && <Summary />}
    </div>
  );
}
function Q({ n, q, children }) { return <div className="q"><div className="q-q"><span>{n}</span>{q}</div><div className="q-a">{children}</div></div>; }
function Opt({ on, onClick, children }) { return <button className={`opt ${on ? "on" : ""}`} aria-pressed={on} onClick={onClick}>{children}</button>; }
function Stepper({ label, value, min, max, onChange }) {
  return (
    <div className="stepper">
      <span className="muted small">{label}</span>
      <div>
        <button className="btn mini" onClick={() => onChange(Math.max(min, value - 1))} aria-label={`Decrease ${label}`}><Icon n="minus" s={14} /></button>
        <input type="number" value={value} min={min} max={max} onChange={(e) => onChange(Math.max(min, Math.min(max, +e.target.value || 0)))} aria-label={label} />
        <button className="btn mini" onClick={() => onChange(Math.min(max, value + 1))} aria-label={`Increase ${label}`}><Icon n="plus" s={14} /></button>
      </div>
    </div>
  );
}
const FIT_DESC = {
  enterprise: "Personal Cloud PC · per-user license · everyone can connect at once",
  dedicated: "Personal Cloud PC · up to 3 per license · 1 connection per license",
  shared: "Shared pool · fresh session · 1 person per Cloud PC at a time · full desktop or Cloud Apps",
};
function FitCard({ id, level }) {
  const m = MODELS[id];
  return (
    <div className={`fit fit-${level}`}>
      <div className="fit-badge">{level === "strong" ? <Glyph g="dot" /> : level === "consider" ? <Glyph g="ring" color="var(--cyan-2)" /> : <Glyph g="dash" />} {FITL[level]}</div>
      <b>{id === "enterprise" ? "Enterprise" : m.short}</b>
      <span>{FIT_DESC[id]}</span>
    </div>
  );
}

function Workforce() {
  const wf = useStore((s) => s.s5.workforce);
  const set = (workforce) => store.set({ s5: { ...store.get().s5, workforce } });
  const upd = (i, p) => set(wf.map((g, j) => (j === i ? { ...g, ...p } : g)));
  return (
    <div className="panel wf">
      <div className="panel-h"><b>Your workforce</b><span className="muted small">Illustrative — edit live</span></div>
      <div className="wf-rows">
        {wf.map((g, i) => {
          const f = fitFor(g);
          const best = ["enterprise", "dedicated", "shared"].filter((k) => f[k] === "strong");
          return (
            <div className="wf-row" key={g.id}>
              <input className="wf-name" value={g.name} onChange={(e) => upd(i, { name: e.target.value })} aria-label="Group name" />
              <div className="wf-fields">
                <label>People<input type="number" min={1} value={g.people} onChange={(e) => upd(i, { people: Math.max(1, +e.target.value || 1), peak: Math.min(g.peak, Math.max(1, +e.target.value || 1)) })} /></label>
                <label>Busiest time<input type="number" min={0} max={g.people} value={g.peak} onChange={(e) => upd(i, { peak: Math.max(0, Math.min(g.people, +e.target.value || 0)) })} /></label>
                <label>Personal<select value={g.personal} onChange={(e) => upd(i, { personal: e.target.value })}>{Q1.map(([v, l]) => <option key={v} value={v}>{v === "yes" ? "Yes" : v === "no" ? "No" : v === "apps" ? "Apps only" : "Not sure"}</option>)}</select></label>
                <label>Access<select value={g.pattern} onChange={(e) => upd(i, { pattern: e.target.value })}>{Q2.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
              </div>
              <div className="wf-fit">{best.length ? best.map((k) => <span key={k} className={`tag m-${k}`}>{MODELS[k].short === "Enterprise" ? "Enterprise" : "Flex " + MODELS[k].short + (k === "shared" && g.personal === "apps" ? " · Cloud Apps" : "")}</span>) : <span className="tag subtle">Understand the pattern first</span>}
                {wf.length > 1 && <button className="btn mini ghost" onClick={() => set(wf.filter((_, j) => j !== i))} aria-label={`Remove ${g.name}`}><Icon n="close" s={12} /></button>}</div>
            </div>
          );
        })}
      </div>
      {wf.length < 5 && <button className="btn ghost" onClick={() => set([...wf, { id: "g" + Date.now(), name: "New group", people: 10, personal: "unsure", pattern: "unsure", peak: 3 }])}><Icon n="plus" s={14} /> Add a group</button>}
    </div>
  );
}

function Explorer() {
  const wf = useStore((s) => s.s5.workforce);
  const sched = useStore((s) => ({ people: s.people, shifts: s.shifts }));
  const pk = peakDemand(sched.people, sched.shifts);
  return (
    <div className="drawer explorer" role="dialog" aria-label="Capacity explorer">
      <div className="panel-h"><b>Capacity explorer</b><button className="x" onClick={() => store.set({ explorerOpen: false })} aria-label="Close"><Icon n="close" /></button></div>
      <p className="muted small">Capacity education, not a licensing assessment or price estimate.</p>
      <div className="ex-sched">
        <b>From the working-day schedule</b>
        <span>{sched.people.length} people · peak simultaneous demand <b>{pk.peak}</b> at {utcLabel(pk.at)} UTC</span>
        <span>Flex Dedicated: max(⌈{sched.people.length} ÷ 3⌉, {pk.peak}) = <b>{dedicatedMinLicenses(sched.people.length, pk.peak)}</b> license{dedicatedMinLicenses(sched.people.length, pk.peak) > 1 ? "s" : ""}</span>
      </div>
      <table className="ex-t">
        <thead><tr><th>Group</th><th>Enterprise</th><th>Flex Dedicated</th><th>Flex Shared</th></tr></thead>
        <tbody>
          {wf.map((g) => {
            const e = plannedQuantities("enterprise", g.people, g.peak), d = plannedQuantities("dedicated", g.people, g.peak), s = plannedQuantities("shared", g.people, g.peak);
            const f = fitFor(g);
            return (
              <tr key={g.id}>
                <th>{g.name}<span className="muted small">{g.people} people · peak {g.peak}</span></th>
                <td className={f.enterprise === "strong" ? "hl" : ""}>{e.licenses} licenses<span className="muted small">{e.pcs} personal Cloud PCs</span></td>
                <td className={f.dedicated === "strong" ? "hl" : ""}>{d.licenses} licenses<span className="muted small">{d.pcs} personal Cloud PCs · max(⌈{g.people}÷3⌉, {g.peak})</span></td>
                <td className={f.shared === "strong" ? "hl" : ""}>{s.licenses} licenses<span className="muted small">{s.pcs} shared Cloud PCs for the group</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="ex-assume">
        <b>Assumptions</b>
        <ul>
          <li>Dedicated: minimum licenses = max(⌈personal Cloud PCs ÷ 3⌉, peak simultaneous users).</li>
          <li>Shared: shared Cloud PCs must cover peak simultaneous users; each needs its own Flex license; availability depends on the group's configured, provisioned pool.</li>
          <li>Enterprise: one personal Cloud PC and one Enterprise license per person in this example.</li>
          {ASSUMPTIONS.slice(0, 5).map((a) => <li key={a}>{a}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Summary() {
  const wf = useStore((s) => s.s5.workforce);
  const customer = useStore((s) => s.customer);
  const cols = { enterprise: [], dedicated: [], shared: [], unknown: [] };
  for (const g of wf) {
    const f = fitFor(g);
    const best = ["enterprise", "dedicated", "shared"].filter((k) => f[k] === "strong");
    if (!best.length) cols.unknown.push(g); else best.forEach((k) => cols[k].push(g));
  }
  const C = ({ k, title, sub }) => (
    <div className={`sum-col m-${k}`}>
      <div className="sum-ic">{k === "shared" ? <Icon n="people" s={26} /> : k === "unknown" ? <Icon n="info" s={26} /> : <Icon n="pc" s={26} />}</div>
      <b>{title}</b><span className="muted small">{sub}</span>
      {cols[k].length ? cols[k].map((g) => <div key={g.id} className="sum-g">{g.name}<span>{g.people} people</span></div>) : <div className="sum-g empty">—</div>}
    </div>
  );
  return (
    <div className="summary" role="dialog" aria-label="Summary">
      <button className="x" onClick={() => store.set({ summaryOpen: false })} aria-label="Close summary"><Icon n="close" /></button>
      <div className="kicker">{customer ? `${customer} · ` : ""}Your workforce</div>
      <h1 className="sum-h">{CL.scene5}</h1>
      <div className="sum-cols">
        <C k="enterprise" title="Windows 365 Enterprise" sub="Personal desktop, all day" />
        <div className="sum-flex"><div className="fit-flex-cap">Windows 365 Flex</div><div className="sum-pair"><C k="dedicated" title="Dedicated" sub="Personal desktop, at different times" /><C k="shared" title="Shared" sub="Task-focused, take turns — desktop or Cloud Apps" /></div></div>
        {cols.unknown.length > 0 && <C k="unknown" title="Understand first" sub="Pattern not yet known" />}
      </div>
      <p className="muted">One Windows experience — delivered around how each group works.</p>
    </div>
  );
}
