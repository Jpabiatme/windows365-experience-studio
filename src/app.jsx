import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { useStore, actions, store } from "./store.js";
import { attachCanvas, onResize, kick, globeAvailable } from "./engine.js";
import { Icon } from "./ui.jsx";
import { Opening, Scene1, Scene2, Scene3, Scene4, Scene5 } from "./scenes.jsx";
import { applyPalette } from "./sim.js";
import { NOTES, FIVE_MINUTE_TRACK } from "./notes.js";
import { SOURCES, LAST_REVIEWED, ASSUMPTIONS } from "./facts.js";
import { TOUR, TOUR_TOTAL, startTour, stopTour, tourGo } from "./tour.js";
import "./styles.css";

const SCENES = [
  { n: 1, label: "Cloud PC", title: "Meet your Cloud PC" },
  { n: 2, label: "Working day", title: "Follow the working day" },
  { n: 3, label: "Models", title: "Change the model" },
  { n: 4, label: "Overlap", title: "What happens when shifts overlap?" },
  { n: 5, label: "Find the fit", title: "Find the fit for your people" },
];
const chan = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("w365-experience-studio") : null;

function Stage() {
  const scene = useStore((s) => s.scene);
  const stageRef = useRef(null), cvRef = useRef(null), fxRef = useRef(null);
  const [noCanvas, setNoCanvas] = useState(false);
  useEffect(() => {
    attachCanvas(cvRef.current, stageRef.current, fxRef.current);
    if (!globeAvailable()) setNoCanvas(true);
    const ro = new ResizeObserver(() => onResize());
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);
  return (
    <main className={`stage scene-${scene}`} ref={stageRef}>
      <div className="stage-bg" />
      <canvas ref={cvRef} className="globe-cv" aria-label="Globe showing where employees connect from" role="img" />
      {noCanvas && scene >= 2 && scene <= 4 && <div className="nocanvas">Map view unavailable on this device — people, Cloud PCs and counters below remain fully interactive.</div>}
      {scene === 0 && <Opening />}
      {scene === 1 && <Scene1 />}
      {scene === 2 && <Scene2 />}
      {scene === 3 && <Scene3 />}
      {scene === 4 && <Scene4 />}
      {scene === 5 && <Scene5 />}
      {scene === 0 && <div className="foot-note">Illustrative demo · synthetic people · product facts reviewed {LAST_REVIEWED}</div>}
      <canvas ref={fxRef} className="fx-cv" aria-hidden="true" />
    </main>
  );
}

function TopBar() {
  const st = useStore((s) => ({ paused: s.paused, customer: s.customer, presenter: s.presenterOpen, tour: s.tour.active, settings: s.settingsOpen }));
  const fs = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  return (
    <header className="topbar">
      <button className="brand" onClick={() => actions.goScene(0)} aria-label="Back to opening">
        {!__HOSTED__ && <><span className="brand-ms">Microsoft</span><span className="brand-div" aria-hidden="true" /></>}
        <span className="brand-t">Windows 365 <b>Experience Studio</b></span>
        {st.customer && <span className="brand-for">for {st.customer}</span>}
      </button>
      <div className="tb-right">
        {!st.tour ? <button className="btn ghost" onClick={startTour}><Icon n="tour" /> Guided tour</button>
          : <button className="btn ghost on" onClick={stopTour}><Icon n="close" /> Exit tour</button>}
        <button className={`btn pausebtn ${st.paused ? "on" : ""}`} onClick={actions.togglePause} aria-pressed={st.paused}>
          <Icon n={st.paused ? "play" : "pause"} /> {st.paused ? "Resume" : "Pause"}
        </button>
        <button className="btn ghost" onClick={actions.reset}><Icon n="reset" /> Reset demo</button>
        <div className="pop-wrap">
          <button className={`btn icon ghost ${st.settings ? "on" : ""}`} onClick={() => store.set({ settingsOpen: !st.settings })} aria-label="View settings" aria-expanded={st.settings}><Icon n="gear" /></button>
          {st.settings && <Settings />}
        </div>
        <button className="btn icon ghost" onClick={fs} aria-label="Full screen" title="Full screen"><Icon n="full" /></button>
        <button className={`btn ghost ${st.presenter ? "on" : ""}`} onClick={() => store.set({ presenterOpen: !st.presenter })} aria-pressed={st.presenter}><Icon n="notes" /> Presenter</button>
      </div>
    </header>
  );
}

function Settings() {
  const st = useStore((s) => ({ view: s.view, rm: s.reducedMotion, pah: s.pauseAtHandoffs, theme: s.theme }));
  return (
    <div className="pop" role="dialog" aria-label="View settings">
      <div className="pop-row"><span>Theme</span>
        <div className="seg">{[["light", "Light"], ["dark", "Dark"]].map(([v, l]) => <button key={v} className={st.theme === v ? "on" : ""} onClick={() => store.set({ theme: v })}>{l}</button>)}</div></div>
      <div className="pop-row"><span>Map view</span>
        <div className="seg">{[["globe", "3D globe"], ["flat", "2D map"]].map(([v, l]) => <button key={v} className={st.view === v ? "on" : ""} onClick={() => store.set({ view: v })}>{l}</button>)}</div></div>
      <label className="toggle"><input type="checkbox" checked={st.rm} onChange={(e) => store.set({ reducedMotion: e.target.checked })} /><span>Reduced motion</span></label>
      <label className="toggle"><input type="checkbox" checked={st.pah} onChange={(e) => store.set({ pauseAtHandoffs: e.target.checked })} /><span>Pause briefly at handoffs</span></label>
      <div className="muted small">Shortcuts (optional): 0–5 scenes · Space play · ← → handoffs · P presenter · F full screen</div>
    </div>
  );
}

function Rail() {
  const scene = useStore((s) => s.scene);
  return (
    <nav className="rail" aria-label="Scenes">
      <button className={`rail-b ${scene === 0 ? "on" : ""}`} onClick={() => actions.goScene(0)} aria-current={scene === 0}><Icon n="home" /><span>Start</span></button>
      {SCENES.map((s) => (
        <button key={s.n} className={`rail-b ${scene === s.n ? "on" : ""}`} onClick={() => actions.goScene(s.n)} aria-current={scene === s.n} title={s.title}>
          <span className="rail-n">{s.n}</span><span>{s.label}</span>
        </button>
      ))}
    </nav>
  );
}

function PresenterBody({ scene, popup }) {
  const customer = useStore((s) => s.customer);
  const n = NOTES[scene] || NOTES[0];
  const [tech, setTech] = useState(true);
  return (
    <div className="pres-body">
      <div className="kicker">{scene ? `Scene ${scene}` : "Opening"} · presenter only</div>
      <h2>{n.title}</h2>
      <div className="pres-sec"><b>Talk track</b><p>{n.talk}</p></div>
      <div className="pres-sec land"><b>Key point to land</b><p>{n.land}</p></div>
      <div className="pres-sec"><button className="link" onClick={() => setTech(!tech)} aria-expanded={tech}>{tech ? "▾" : "▸"} Technical detail</button>
        {tech && <ul>{n.tech.map((t) => <li key={t}>{t}</li>)}</ul>}</div>
      <div className="pres-sec"><b>Scenario assumptions</b><ul>{ASSUMPTIONS.map((a) => <li key={a}>{a}</li>)}</ul></div>
      <div className="pres-sec"><b>Five-minute track</b>
        <ol className="track">{FIVE_MINUTE_TRACK.map(([t, s, d]) => <li key={t}><span>{t}</span><b>{s}</b> {d}</li>)}</ol></div>
      {!popup && (
        <div className="pres-sec"><b>Customer name</b>
          <input className="input" placeholder="e.g. Contoso" value={customer} onChange={(e) => store.set({ customer: e.target.value })} aria-label="Customer name" /></div>
      )}
      <div className="pres-sec"><b>Sources</b> <span className="muted small">Last reviewed {LAST_REVIEWED}</span>
        <ul className="src">{SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}</ul></div>
    </div>
  );
}

function Presenter() {
  const { open, scene } = useStore((s) => ({ open: s.presenterOpen, scene: s.scene }));
  if (!open) return null;
  const pop = () => {
    const w = window.open(location.href.split("#")[0] + "#presenter", "w365presenter", "width=520,height=860");
    if (!w) store.set({ toast: "Your browser blocked the presenter window — the side panel works the same way." });
  };
  return (
    <aside className="presenter" aria-label="Presenter notes">
      <div className="panel-h"><b>Presenter</b>
        <div><button className="btn mini ghost" onClick={pop} title="Open notes in a separate window — share only the main window in Teams">Pop out</button>
          <button className="x" onClick={() => store.set({ presenterOpen: false })} aria-label="Close presenter notes"><Icon n="close" /></button></div></div>
      <p className="muted small">Tip: in Teams, share only this browser window and pop the notes out — or close this panel before sharing your screen.</p>
      <PresenterBody scene={scene} />
    </aside>
  );
}

function PresenterWindow() {
  const theme = useStore((s) => s.theme);
  const [scene, setScene] = useState(0);
  const [tour, setTour] = useState(null);
  useEffect(() => {
    if (!chan) return;
    chan.onmessage = (e) => { if (e.data?.type === "state") { setScene(e.data.scene); setTour(e.data.tour); } };
    chan.postMessage({ type: "hello" });
  }, []);
  return (
    <div className={`app theme-${theme} pres-window`}>
      <div className="pw-nav">{[0, 1, 2, 3, 4, 5].map((n) => <button key={n} className={`btn mini ${scene === n ? "on" : ""}`} onClick={() => chan?.postMessage({ type: "go", scene: n })}>{n === 0 ? "Start" : n}</button>)}
        <button className="btn mini" onClick={() => chan?.postMessage({ type: "pause" })}>Pause / resume</button>
        <button className="btn mini" onClick={() => chan?.postMessage({ type: "reset" })}>Reset demo</button></div>
      {tour && <div className="pw-tour">Tour step {tour.step + 1}/{TOUR.length}: {TOUR[tour.step]?.cap}</div>}
      {!chan && <p className="muted">This browser can't sync windows; use the in-app presenter panel.</p>}
      <PresenterBody scene={scene} popup />
    </div>
  );
}

function TourBar() {
  const tour = useStore((s) => s.tour);
  const paused = useStore((s) => s.paused);
  if (!tour.active) return null;
  const step = TOUR[tour.step];
  const done = TOUR.slice(0, tour.step).reduce((a, s) => a + s.dur, 0) + tour.elapsed;
  return (
    <div className="tourbar" role="status">
      <div className="tour-prog"><i style={{ width: `${(done / TOUR_TOTAL) * 100}%` }} /></div>
      <span className="tour-step">Guided tour · {tour.step + 1}/{TOUR.length}</span>
      <span className="tour-cap">{step.cap}</span>
      <button className="btn mini" onClick={() => tourGo(tour.step - 1)} disabled={tour.step === 0} aria-label="Previous tour step"><Icon n="prev" s={14} /></button>
      <button className="btn mini" onClick={actions.togglePause} aria-label={paused ? "Resume tour" : "Pause tour"}><Icon n={paused ? "play" : "pause"} s={14} /></button>
      <button className="btn mini" onClick={() => tourGo(tour.step + 1)} disabled={tour.step === TOUR.length - 1} aria-label="Next tour step"><Icon n="next" s={14} /></button>
      <button className="btn mini ghost" onClick={stopTour}>Explore freely</button>
    </div>
  );
}

function Toast() {
  const t = useStore((s) => s.toast);
  return t ? <div className="toast" role="status">{t}</div> : null;
}

function App() {
  const { paused, rm, scene, theme } = useStore((s) => ({ paused: s.paused, rm: s.reducedMotion, scene: s.scene, theme: s.theme }));
  applyPalette(theme);
  const tour = useStore((s) => s.tour);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input,select,textarea")) return;
      const st = store.get();
      if (/^[0-5]$/.test(e.key)) actions.goScene(+e.key);
      else if (e.key === " " && st.scene >= 2 && st.scene <= 4 && !e.target.closest("button")) { e.preventDefault(); actions.togglePlay(); }
      else if (e.key === "ArrowRight" && st.scene >= 2 && st.scene <= 4 && !e.target.closest("[role=slider]")) actions.jumpHandoff(1);
      else if (e.key === "ArrowLeft" && st.scene >= 2 && st.scene <= 4 && !e.target.closest("[role=slider]")) actions.jumpHandoff(-1);
      else if (e.key === "p" || e.key === "P") store.set({ presenterOpen: !st.presenterOpen });
      else if (e.key === "f" || e.key === "F") { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
      else if (e.key === "Escape") store.set({ compareOpen: false, explorerOpen: false, summaryOpen: false, settingsOpen: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { chan?.postMessage({ type: "state", scene, tour: tour.active ? tour : null }); }, [scene, tour.active, tour.step]);
  useEffect(() => {
    if (!chan) return;
    chan.onmessage = (e) => {
      const d = e.data || {};
      if (d.type === "go") actions.goScene(d.scene);
      if (d.type === "pause") actions.togglePause();
      if (d.type === "reset") actions.reset();
      if (d.type === "hello") { const s = store.get(); chan.postMessage({ type: "state", scene: s.scene, tour: s.tour.active ? s.tour : null }); }
    };
  }, []);
  return (
    <div className={`app theme-${theme} ${paused ? "paused" : ""} ${rm ? "reduced" : ""} ${tour.active ? "touring" : ""}`}>
      <TopBar />
      <div className="body"><Rail /><Stage /><Presenter /></div>
      <TourBar />
      <Toast />
      {paused && <div className="paused-badge" aria-live="polite"><Icon n="pause" s={14} /> Paused</div>}
    </div>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(location.hash === "#presenter" ? <PresenterWindow /> : <App />);
kick();
if (/[?&]debug/.test(location.search)) window.__studio = { store, actions };
