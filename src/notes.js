// Presenter notes per scene — kept separate from the customer canvas.
import { TECH_DETAIL as TD } from "./facts.js";

export const NOTES = {
  0: {
    title: "Opening",
    talk: "Today I want to show you Windows 365 through your people — where they work, when they work, and what they need from Windows.",
    land: "One Windows experience, delivered in different ways depending on how people work.",
    tech: [TD.clients],
  },
  1: {
    title: "Meet your Cloud PC",
    talk: "This is Mei. The laptop in front of her is just the endpoint. Her actual Windows desktop — apps, files, settings — runs as a Cloud PC in the Microsoft cloud and is streamed to whatever supported device she uses. Switch devices and her Cloud PC doesn't change. Some people don't need a whole desktop — switch to Cloud Apps: the same streaming, but only one app window appears on their device.",
    land: "The device is how you reach Windows. The Cloud PC is where Windows lives.",
    tech: [TD.clients, "A network connection is required; feature support varies by client app and platform.", TD.cloudApps, TD.cloudAppsVerify, "The desktop and app previews are illustrative, not live sessions."],
  },
  2: {
    title: "Follow the working day",
    talk: "Mei, Alex and Jordan work at different times. Each has their own personal Cloud PC — three of them. But because they don't connect at the same time, one Windows 365 Flex license, which provisions up to three dedicated Cloud PCs with one concurrent connection, covers this simplified example. Watch the handoff: Mei signs off, Alex connects to his own Cloud PC — nothing moves between them.",
    land: "Different people. Their own Cloud PCs. Shared capacity across working hours.",
    tech: [TD.tenant, TD.dedicatedLimit, TD.power, "The globe shows where people connect from. Cloud PCs are hosted in the region set in the provisioning policy and do not move at handoff."],
  },
  3: {
    title: "Change the model",
    talk: "Same people, same day — three ways to deliver it. Enterprise gives everyone a personal Cloud PC and their own license, so anyone can connect at any time. Flex Dedicated keeps personal Cloud PCs but shares connection capacity across working hours. Flex Shared is a pool people take turns using; when someone signs out, their local data is removed and the Cloud PC is ready for the next person. Flex Shared can also deliver Cloud Apps — just the apps people need, from the same shared Cloud PCs and licenses.",
    land: "Pick the model by how personal the desktop needs to be and when people connect.",
    tech: [TD.cleanup, TD.sharedLimit, TD.cloudApps, TD.cloudAppsLimit, TD.cloudAppsOpen, TD.sharedCloud, "Adding a fourth person in Dedicated needs a fourth personal Cloud PC — beyond what one license provisions."],
  },
  4: {
    title: "What happens when shifts overlap?",
    talk: "Time zones explain the opportunity, but real schedules decide capacity. Let's extend Alex's shift by two hours. Now Alex and Jordan both need to connect between 16:00 and 18:00 UTC — two people against a planned capacity of one. Alex stays connected; Jordan's connection is over plan. Planning for the overlap means a second license in Dedicated, or a second licensed and provisioned shared Cloud PC in Shared.",
    land: "Time zones help explain the opportunity. Actual simultaneous demand determines the capacity you need.",
    tech: [TD.buffer, "This simplified example excludes the Dedicated concurrency buffer; in production, short excursions above the license count may be absorbed by it, but sustained peaks should be planned.", TD.report],
  },
  5: {
    title: "Find the fit for your people",
    talk: "Let's work through your workforce. Three questions: does each person need their own personalized desktop, when do they need access, and how many connect at the busiest time? Job titles don't decide the model — a contractor could fit any of the three. If people only need one or two apps, Flex Shared with Cloud Apps is an option.",
    land: "Choose the experience around the work.",
    tech: [TD.prereqs, "Cloud Apps requires Windows 365 Flex licenses deployed in Shared mode.", "The capacity explorer is educational, not a licensing assessment. Validate with actual usage data and your Microsoft account team."],
  },
};

export const FIVE_MINUTE_TRACK = [
  ["0:00", "Opening", "One Windows experience, different ways to empower your people."],
  ["0:20", "Scene 1", "The endpoint vs the Cloud PC. Switch Windows laptop → Mac → tablet; the Cloud PC stays the same. Then Cloud Apps: just one app window."],
  ["1:00", "Scene 2", "Mei → Alex → Jordan handoffs. 3 people, 3 personal Cloud PCs, 1 Flex license, 1 baseline connection."],
  ["2:05", "Scene 3", "Enterprise (everyone at once) vs Flex Dedicated (personal, shared capacity) vs Flex Shared (sign out → clean up → next person), as a full desktop or Cloud Apps."],
  ["3:15", "Scene 4", "Extend Alex's shift: two people, capacity one. Plan for the overlap; compare Shared and Enterprise."],
  ["4:20", "Scene 5", "Shift worker vs task worker; mixed workforce. Choose the experience around the work."],
];
