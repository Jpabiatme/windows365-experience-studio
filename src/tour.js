// Guided tour (~5 minutes). Each step sets up a known state, then the presenter talks.
import { actions, store } from "./store.js";
import { BASE_SHIFTS } from "./sim.js";

const S = (p) => store.set(p);
const s5 = (p) => S({ s5: { ...store.get().s5, ...p } });

export const TOUR = [
  { scene: 1, dur: 14, cap: "A Cloud PC is a personal Windows desktop that runs in the Microsoft cloud.", run: () => { actions.goScene(1); S({ s1: { device: "windows", clock: 0, exp: "desktop" } }); } },
  { scene: 1, dur: 10, cap: "Change the device — the Cloud PC stays the same.", run: () => S({ s1: { ...store.get().s1, device: "mac", clock: 7 } }) },
  { scene: 1, dur: 8, cap: "Tablet, laptop or Mac: one Windows identity, streamed to the device in front of you.", run: () => S({ s1: { ...store.get().s1, device: "tablet", clock: 7 } }) },
  { scene: 1, dur: 10, cap: "Or stream just one app: Windows 365 Cloud Apps puts a single app window on the device.", run: () => S({ s1: { ...store.get().s1, device: "windows", exp: "app", clock: 7 } }) },
  { scene: 2, dur: 15, cap: "Three people, three time zones — each with their own personal Cloud PC.", run: () => { actions.goScene(2, { noAutoplay: true }); S({ t: 420, playing: false }); } },
  { scene: 2, dur: 17, cap: "Handoff: Mei signs off in Singapore, Alex starts in London.", run: () => actions.jumpHandoff(1) },
  { scene: 2, dur: 17, cap: "Alex hands off to Jordan in New York. One Flex license, one connection at a time.", run: () => { S({ t: 940 }); actions.jumpHandoff(1); } },
  { scene: 2, dur: 13, cap: "Past midnight UTC, Mei is back on her own Cloud PC — her files are still there.", run: () => { S({ t: 1420 }); actions.jumpHandoff(1); } },
  { scene: 3, dur: 18, cap: "Enterprise: each person has their own license — everyone can connect at once.", run: () => { actions.goScene(3); actions.setModel("enterprise"); actions.connectEveryone(); } },
  { scene: 3, dur: 16, cap: "Flex Dedicated: personal Cloud PCs, sharing one baseline connection across working hours.", run: () => { actions.setModel("dedicated"); S({ t: 600 }); } },
  { scene: 3, dur: 24, cap: "Flex Shared: one shared Cloud PC. Sign out, clean up, ready for the next person.", run: () => { actions.setModel("shared"); S({ t: 460 }); actions.jumpHandoff(1); } },
  { scene: 3, dur: 14, cap: "Cloud Apps: the same shared Cloud PC, but people get just the app they need.", run: () => { actions.setSharedExp("apps"); S({ t: 600 }); } },
  { scene: 3, dur: 14, cap: "The difference, side by side.", run: () => { actions.setSharedExp("desktop"); S({ compareOpen: true }); } },
  { scene: 4, dur: 19, cap: "Alex works two extra hours. Now two people need a connection at the same time.", run: () => { actions.goScene(4); actions.setModel("dedicated"); S({ shifts: { ...BASE_SHIFTS }, s4Shifts: { ...BASE_SHIFTS } }); actions.introduceOverlap(); } },
  { scene: 4, dur: 15, cap: "Plan for the overlap: capacity follows peak simultaneous demand.", run: () => actions.planForOverlap() },
  { scene: 4, dur: 18, cap: "In Shared mode, more capacity means another licensed, provisioned shared Cloud PC.", run: () => { actions.setModel("shared"); S({ t: 1020 }); setTimeout(() => actions.planForOverlap(), 2200); } },
  { scene: 4, dur: 11, cap: "With Enterprise, everyone simply connects to their own Cloud PC.", run: () => { actions.setModel("enterprise"); S({ t: 1020 }); } },
  { scene: 5, dur: 20, cap: "A rotating shift worker who needs a personalized desktop…", run: () => { actions.goScene(5); s5({ persona: "shift", personal: "yes", pattern: "shifts", people: 12, peak: 4 }); } },
  { scene: 5, dur: 14, cap: "…versus someone who only needs one business app.", run: () => s5({ persona: "apps", personal: "apps", pattern: "brief", people: 30, peak: 6 }) },
  { scene: 5, dur: 14, cap: "Choose the experience around the work.", run: () => S({ summaryOpen: true }) },
];
export const TOUR_TOTAL = TOUR.reduce((a, s) => a + s.dur, 0);

export function startTour() {
  store.set({ tour: { active: true, step: 0, elapsed: 0 }, paused: false, presenterOpen: false });
}
export function stopTour() { store.set({ tour: { active: false, step: 0, elapsed: 0 } }); }
export function tourGo(i) {
  const n = Math.max(0, Math.min(TOUR.length - 1, i));
  store.set({ tour: { active: true, step: n, elapsed: 0 } });
}
