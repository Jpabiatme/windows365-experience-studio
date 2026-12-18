// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT FACTS — edit here when terminology or features change.
// UI components read from this file; no product claims are hard-coded in scenes.
// Last reviewed against Microsoft Learn on the date below.
// ─────────────────────────────────────────────────────────────────────────────

export const LAST_REVIEWED = "December 17, 2026";

export const SOURCES = [
  { label: "What is Windows 365?", url: "https://learn.microsoft.com/en-us/windows-365/overview" },
  { label: "What is Windows 365 Flex?", url: "https://learn.microsoft.com/en-us/windows-365/enterprise/introduction-windows-365-flex" },
  { label: "Windows 365 Flex licensing", url: "https://learn.microsoft.com/en-us/windows-365/enterprise/windows-365-flex-license" },
];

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
    shared: "A shared pool the group takes turns using" },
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
  sharedCloud: "Shared mode is currently available in Azure Global Cloud only.",
  prereqs: "Each Flex user also needs Windows Enterprise, Microsoft Intune and Microsoft Entra ID P1 (included in Microsoft 365 E3/E5/F3/A3/A5 and Business Premium).",
  clients: "Access via browser and the Windows App on Windows, macOS, iOS/iPadOS and Android. Capabilities differ by client.",
  power: "Dedicated Flex Cloud PCs power off after sign-off and power on at connection, with optional intelligent prestart and session state retention.",
};
