// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT FACTS — edit here when terminology or features change.
// UI components read from this file; no product claims are hard-coded in scenes.
// Last reviewed against Microsoft Learn on the date below.
// ─────────────────────────────────────────────────────────────────────────────

export const LAST_REVIEWED = "December 18, 2026";

export const SOURCES = [
  { label: "What is Windows 365?", url: "https://learn.microsoft.com/en-us/windows-365/overview" },
  { label: "What is Windows 365 Flex?", url: "https://learn.microsoft.com/en-us/windows-365/enterprise/introduction-windows-365-flex" },
  { label: "Windows 365 Flex licensing", url: "https://learn.microsoft.com/en-us/windows-365/enterprise/windows-365-flex-license" },
  { label: "Windows 365 Cloud Apps", url: "https://learn.microsoft.com/en-us/windows-365/enterprise/cloud-apps" },
  { label: "Windows 365 requirements", url: "https://learn.microsoft.com/en-us/windows-365/requirements" },
  { label: "Cloud Apps general availability (Windows IT Pro Blog)", url: "https://techcommunity.microsoft.com/blog/windows-itpro-blog/windows-365-frontline-updates-and-cloud-apps-general-availability/4470644" },
];

// Short source tags used on the "Details for IT" cards.
export const SRC = {
  overview: "Microsoft Learn · What is Windows 365?",
  flex: "Microsoft Learn · What is Windows 365 Flex?",
  license: "Microsoft Learn · Flex licensing",
  cloudapps: "Microsoft Learn · Windows 365 Cloud Apps",
  req: "Microsoft Learn · Requirements",
  blog: "Windows IT Pro Blog · Cloud Apps GA",
  faq: "microsoft.com · Windows 365 FAQ",
};

export const MODELS = {
  enterprise: {
    id: "enterprise",
    name: "Windows 365 Enterprise",
    short: "Enterprise",
    family: null,
    licenseNoun: "Enterprise license",
    tagline: "Personal access without sharing Flex connection capacity.",
    pcKind: "personal",
  },
  dedicated: {
    id: "dedicated",
    name: "Windows 365 Flex — Dedicated",
    short: "Dedicated",
    family: "Flex",
    licenseNoun: "Flex license",
    tagline: "Personal Cloud PCs for people who work at different times.",
    pcKind: "personal",
  },
  shared: {
    id: "shared",
    name: "Windows 365 Flex — Shared",
    short: "Shared",
    family: "Flex",
    licenseNoun: "Flex license",
    tagline: "Shared access for occasional or task-focused work.",
    pcKind: "shared",
  },
};

// Entitlement numbers used by the simplified scenarios.
export const ENTITLEMENTS = {
  dedicatedPcsPerLicense: 3,          // up to three dedicated Cloud PCs per Flex license
  dedicatedConcurrentPerLicense: 1,   // one concurrent session per license (baseline)
  sharedPcsPerLicense: 1,             // one shared Cloud PC per Flex license
  sharedUsersPerPcAtOnce: 1,          // one connected user per shared Cloud PC
  enterprisePcsPerLicense: 1,         // simplified example: one personal Cloud PC per Enterprise license
};

// Demo timing (accelerated; not production timings).
export const DEMO_TIMING = {
  signOutMinutes: 2,     // simulated minutes shown as "Signing out"
  cleanupMinutes: 8,     // simulated minutes shown as "Cleaning up" (accelerated)
  provisionSeconds: 4.5, // real seconds for an illustrative "provisioning" animation
};

export const COMPARISON = [
  { row: "Cloud PC",
    enterprise: "One personal Cloud PC per person",
    dedicated: "One personal Cloud PC per person",
    shared: "A shared pool the group takes turns using — as a full desktop or as individual Cloud Apps" },
  { row: "Personalization",
    enterprise: "Files, apps and settings persist",
    dedicated: "Files, apps and settings persist",
    shared: "Fresh local workspace each session — local user data removed at sign-out" },
  { row: "License relationship",
    enterprise: "Per-user Enterprise license",
    dedicated: "Tenant-level Flex license — provisions up to 3 personal Cloud PCs",
    shared: "Tenant-level Flex license — provisions 1 shared Cloud PC" },
  { row: "Simultaneous access",
    enterprise: "Everyone can connect at once",
    dedicated: "1 concurrent connection per license (baseline)",
    shared: "1 connected person per shared Cloud PC" },
  { row: "Suited to",
    enterprise: "Full-day, personal desktop work",
    dedicated: "Personalized work at different times — shifts, part-time",
    shared: "Brief, task-focused, occasional access" },
];

export const CUSTOMER_LINES = {
  opening: "One Windows experience. Different ways to empower your people.",
  scene1: "Your Windows desktop runs in the Microsoft cloud and is streamed to a supported device.",
  scene1apps: "Or stream only the apps people need — Windows 365 Cloud Apps runs them on a shared Cloud PC.",
  scene2: "Different people. Their own Cloud PCs. Shared capacity across working hours.",
  scene4: "Time zones help explain the opportunity. Actual simultaneous demand determines the capacity you need.",
  scene5: "Choose the experience around the work.",
  hostingLabel: "Employee locations shown; hosting region configured separately.",
  simplified: "Simplified example",
  clientNote: "Experience varies by client app and device. A network connection is required.",
  previewNote: "Illustrative preview — not a live Windows session.",
};

export const ASSUMPTIONS = [
  "One tenant.",
  "All Cloud PCs are the same size.",
  "An appropriately configured provisioning policy for each group.",
  "No dedicated capacity reservations.",
  "No temporary concurrency buffer (Dedicated mode has one; it is not a substitute for planning sustained capacity).",
  "Enterprise is modeled as one personal Cloud PC and one Enterprise license per person.",
  "Illustrative shifts on a fixed date (December 17, 2026), not typical office hours.",
  "Shared-mode sign-out and cleanup are accelerated for the demo.",
];

export const TECH_DETAIL = {
  tenant: "Flex licenses are pooled at the tenant level and are not assigned to individual users. The Microsoft 365 admin center shows them as assigned to zero users; usage appears in the Windows 365 utilization report.",
  dedicatedLimit: "Dedicated maximum active sessions = Flex licenses purchased for the tenant, excluding licenses used for Shared mode Cloud PCs.",
  sharedLimit: "Shared maximum active sessions = Flex licenses allocated to that group. Only one user can connect to a shared Cloud PC at a time.",
  buffer: "Dedicated mode includes a temporary concurrency buffer that allows exceeding the maximum a limited number of times per day. It is not available in Shared mode or for GPU-enabled Cloud PCs. Plan sustained peaks with licenses, not the buffer.",
  cleanup: "When a user signs out of a shared Cloud PC, user data is deleted and the Cloud PC is released for the next user. Optional User Experience Sync can store app data and Windows settings in the cloud — outside this basic story.",
  cloudApps: "Windows 365 Cloud Apps streams individual apps instead of a full desktop. It runs on Windows 365 Flex Cloud PCs in Shared mode: the provisioning policy's Experience is set to \"Access only apps\", apps discovered from the image's Start menu are published, and users open them in Windows App.",
  cloudAppsLimit: "The maximum number of active Cloud App sessions for a provisioning policy equals the number of Windows 365 Flex licenses assigned to that policy. Monitor with the Connected Windows 365 Flex Cloud PCs report.",
  cloudAppsOpen: "A published app can open other apps on the Cloud PC (for example, a link in Outlook can open Edge). Use Application Control for Windows for tighter control.",
  cloudAppsVerify: "Microsoft Learn doesn't state how many apps one person can open within a single Cloud App session, or browser access for Cloud Apps — confirm before promising either.",
  sharedCloud: "Shared mode is currently available in Azure Global Cloud only.",
  prereqs: "Each Flex user also needs Windows Enterprise, Microsoft Intune and Microsoft Entra ID P1 (included in Microsoft 365 E3/E5/F3/A3/A5 and Business Premium).",
  clients: "Access via browser and the Windows App on Windows, macOS, iOS/iPadOS and Android. Capabilities differ by client.",
  power: "Dedicated Flex Cloud PCs power off after sign-off and power on at connection, with optional intelligent prestart and session state retention.",
  report: "Monitor Flex concurrency with the Connected Windows 365 Flex Cloud PCs report.",
};


// ── Cloud Apps (Flex Shared, "Access only apps") ─────────────────────────────
export const CLOUD_APP = {
  name: "Order lookup",                // synthetic line-of-business app used in the demo
  experienceLabel: "Access only apps", // provisioning policy Experience setting
  short: "Cloud Apps",
  tagline: "Just the apps people need — streamed from a shared Cloud PC.",
};

// ── "Details for IT" cards, per scene (and per model where it matters) ───────
export const DETAILS = {
  1: [
    { t: "Streamed, not installed", d: "Windows 365 streams the Windows desktop, apps, settings and content from the Microsoft cloud to the user's device.", src: SRC.faq },
    { t: "Persistent by design", d: "A personal Cloud PC keeps its apps, settings and files between sessions, like a physical PC.", src: "Microsoft Learn · Windows 365 training" },
    { t: "Managed like any Windows device", d: "Cloud PCs are managed in the Microsoft Intune admin center and enrolled in Intune, so existing policies and app deployment apply.", src: SRC.req },
    { t: "Full desktop or just apps", d: "With Windows 365 Cloud Apps, organizations can stream specific apps instead of a full desktop. Cloud Apps run on Windows 365 Flex in Shared mode.", src: SRC.cloudapps },
    { t: "Network required", d: "The desktop is streamed, so the device needs a network connection. Feature support varies by client app and platform.", src: SRC.overview },
  ],
  2: [
    { t: "Licenses are tenant-level", d: "Flex licenses are pooled at the tenant and aren't assigned to individual users — the admin center shows them assigned to zero users.", src: SRC.license },
    { t: "Up to 3 Cloud PCs per license", d: "In Dedicated mode one Flex license provisions up to three personal Cloud PCs, each assigned to one user.", src: SRC.flex },
    { t: "One active session per license", d: "Each Flex license provides one concurrent session. When a user signs off, the session is released for someone else.", src: SRC.flex },
    { t: "Ready when they connect", d: "Dedicated Cloud PCs power off after sign-off. Intelligent prestart can warm them up; session state retention can hibernate an idle Cloud PC and resume with apps intact.", src: SRC.flex },
    { t: "Hosting region is a setting", d: "The region is chosen in the provisioning policy. People connect from anywhere; their Cloud PC doesn't move at a handoff.", src: SRC.req },
  ],
  3: [
    { t: "Enterprise", d: "A personal Cloud PC with a per-user Enterprise license. Everyone can connect at the same time — no shared Flex connection pool.", src: SRC.overview },
    { t: "Flex Dedicated", d: "Personal, persistent Cloud PCs — up to three per license — that share one connection per license across working hours.", src: SRC.flex },
    { t: "Flex Shared", d: "One license provisions one shared Cloud PC used by a group, one person at a time. At sign-out all user data is deleted and the Cloud PC is released.", src: SRC.flex },
    { t: "Cloud Apps", d: "Set the provisioning policy's Experience to \"Access only apps\". Start-menu apps on the image are discovered and published; users open them in Windows App.", src: SRC.cloudapps },
    { t: "Cloud Apps capacity", d: "Active Cloud App sessions per provisioning policy can't exceed the Flex licenses assigned to that policy.", src: SRC.cloudapps },
    { t: "Optional: keep settings", d: "User Experience Sync can save app settings and data between shared sessions. It's outside this basic demo.", src: SRC.cloudapps },
  ],
  4: [
    { t: "Peak demand sets capacity", d: "Plan Flex licenses for the busiest overlap of real schedules — time zones alone don't guarantee people work at different times.", src: SRC.flex },
    { t: "Dedicated buffer — short peaks only", d: "Dedicated mode has a temporary concurrency buffer for a limited number of times per day. It isn't available in Shared mode or for GPU-enabled Cloud PCs.", src: SRC.flex },
    { t: "Shared: one person per Cloud PC", d: "More simultaneous shared users means more licensed, provisioned shared Cloud PCs for that group — a license alone isn't a ready machine.", src: SRC.flex },
    { t: "Watch real usage", d: "Track concurrency with the Connected Windows 365 Flex Cloud PCs report, then adjust.", src: SRC.cloudapps },
  ],
  5: [
    { t: "Same prerequisites as Enterprise", d: "Flex users need Windows Enterprise E3, Microsoft Intune and Microsoft Entra ID P1 — included in many Microsoft 365 plans.", src: SRC.req },
    { t: "Not tied to F-plan eligibility", d: "Windows 365 Flex isn't governed by the Microsoft 365 F1 or F3 eligibility conditions.", src: "microsoft.com · Windows 365 Flex FAQ" },
    { t: "Cloud Apps needs Flex", d: "Cloud Apps requires Windows 365 Flex licenses deployed in Shared mode.", src: SRC.cloudapps },
    { t: "Mix models", d: "Most organizations combine models: Enterprise for all-day users, Flex Dedicated for shift workers, Flex Shared or Cloud Apps for task access.", src: "Simplified guidance" },
  ],
};
