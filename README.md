# Windows 365 Experience Studio

An interactive presales experience for Windows 365. It has an opening screen and five scenes, a guided tour, presenter notes and a capacity explorer.

## Run it

- **No setup:** open `dist/index.html` in Edge or Chrome. It is one self-contained file with no network, API keys or remote assets.
- **Rebuild after edits:** `npm install`, then `npm run build`. The build bundles `src/` into `dist/index.html`.

## Where things live

| File | Purpose |
|---|---|
| `src/facts.js` | **All product facts**: entitlements, comparison rows, customer lines, assumptions, technical detail, sources, last-reviewed date. Edit this file when terminology or features change. |
| `src/notes.js` | Presenter talk track, key points and the 5-minute run sheet |
| `src/sim.js` | People, time zones, shifts, the UTC timeline and the capacity simulation (a pure function of state + time) |
| `src/store.js` | The single shared state and the actions |
| `src/engine.js` | Animation loop, camera choreography and handoff holds. It sleeps when nothing changes, and when the tab is hidden or paused. |
| `src/globe.js` | Canvas globe: orthographic 3D projection, day/night lighting, 2D map mode |
| `src/tour.js` | Steps of the roughly 5-minute guided tour |
| `tools/land.js` | Hand-simplified continent outlines, sampled at build time into `src/landdots.js` |

Technical note: Three.js could not be installed in the build environment. The globe is therefore a lightweight 3D projection drawn on Canvas 2D. It needs no WebGL, so it runs on any business laptop. A **2D map** view (gear menu) is the fallback view.

## Web link (GitHub Pages)

`npm run build` also copies the app to `docs/index.html`. GitHub Pages serves it from there at
https://jpabiatme.github.io/windows365-experience-studio/ once Pages is turned on (Settings → Pages → Deploy from a branch → `main` / `/docs`).

## What's new: Cloud Apps and more detail

- **Cloud Apps:** Scene 1 has a **Full desktop / Cloud Apps** switch, so the device shows only one streamed app window. In Scene 3, Flex Shared has the same switch: the shared Cloud PC uses the "Access only apps" experience, and the capacity meter counts Cloud App sessions. Scene 5 has an **App-only access** persona, a "just one or two apps" answer, and a workforce group.
- **"Now" line:** a live sentence above the timeline in Scenes 2–4 explains what is happening at that moment (handoffs, cleanup, overlap, unprovisioned people).
- **Details for IT:** a button in every scene opens sourced fact cards for a technical audience. They live in `DETAILS` in `src/facts.js`.

## Branding

- **Default theme: Microsoft light.** It uses the Fluent 2 neutrals, Microsoft blue (`#0F6CBD` / `#0078D4`), Segoe UI Variable, 4–8 px corner radii, Fluent shadows and Fluent status colors. It mirrors the white-and-blue style of the Windows 365 customer slides. A **Dark** theme is in the gear menu.
- The top bar shows "Microsoft | Windows 365 Experience Studio" as plain text. The app does **not** include the Microsoft or Windows 365 logo artwork. To add the official logo, get it from Microsoft's internal brand resources and replace the `.brand-ms` text in `src/app.jsx`, following Microsoft's brand guidelines.
- Theme colors are CSS variables in the "Themes" block at the end of `src/styles.css`. Employee accent colors per theme are in `PALETTES` in `src/sim.js`.

## Operating tips for Teams

- Share **only the browser window**. Open **Presenter → Pop out** to keep notes in a separate window that stays in sync. If the browser blocks the pop-out, close the panel before sharing.
- The top-bar **Pause** freezes everything: timeline, tour and animation. **Reset demo** restores the known starting state of the current scene.
- Every action is one click. Optional shortcuts: `0–5` scenes, `Space` play, `← →` handoffs, `P` presenter, `F` full screen.

## Five-minute talk track

| Time | Scene | What to say / do |
|---|---|---|
| 0:00 | Opening | "One Windows experience. Different ways to empower your people." Click **Begin**. |
| 0:20 | 1 · Meet your Cloud PC | "The laptop is just the endpoint. Mei's Windows — apps, files, settings — runs as a Cloud PC in the Microsoft cloud and streams to her device." Switch Windows laptop → Mac → Tablet: "Same Cloud PC every time." Switch to **Cloud Apps**: "Or just the app they need." |
| 1:00 | 2 · Follow the working day | "Three people, three time zones, three personal Cloud PCs — but they don't work at the same time." Press **Next handoff**: "Mei signs off, Alex connects to *his own* Cloud PC. One Flex license, one baseline connection, shared across working hours." Point at the counters: 3 people / 3 Cloud PCs / 1 license / 1 connection. |
| 2:05 | 3 · Change the model | **Enterprise** + **Everyone connects now**: "Everyone can connect at once." **Dedicated**: "Personal desktops, shared capacity." **Shared** + **Next handoff**: "Sign out → cleaning up → ready for the next person, with a fresh workspace." Open **Show the difference**. |
| 3:15 | 4 · When shifts overlap | **Introduce overlap**: "Alex works two extra hours — now two people need a connection, against planned capacity of one." **Plan for the overlap** → 2 licenses. Switch to Shared → **Plan for the overlap**: "Shared needs another licensed, provisioned shared Cloud PC." Switch to Enterprise: "Everyone connects to their own." "Time zones explain the opportunity; actual simultaneous demand determines capacity." |
| 4:20 | 5 · Find the fit | Click the **Rotating shift worker** persona, then **Brief task access**. Edit **Your workforce** with the customer. **Show the summary**: "Choose the experience around the work." |

## Scenario assumptions (shown in presenter notes and the explorer)

- One tenant; all Cloud PCs are the same size; an appropriately configured provisioning policy.
- No dedicated capacity reservations; no temporary concurrency buffer.
- Enterprise is modeled as one personal Cloud PC and one Enterprise license per person.
- Illustrative shifts on a fixed date, December 17, 2026, derived from one UTC timeline (Asia/Singapore, Europe/London, America/New_York). Shifts are half-open intervals, so adjacent shifts never count as overlapping.
- Shared-mode sign-out (2 simulated minutes) and cleanup (8 simulated minutes) are accelerated and labeled as such. Provisioning a new shared Cloud PC is shown as a short illustrative animation.
- Capacity explorer formulas: Dedicated = max(⌈personal Cloud PCs ÷ 3⌉, peak); Shared = peak shared Cloud PCs, one Flex license each; Enterprise = one license per person. This is educational, not a licensing assessment. It has no pricing, ROI or savings figures.

## Verified against Microsoft Learn (Dec 17, 2026)

- Flex Dedicated: one license provisions up to 3 Cloud PCs, each for a single user, with one concurrent session per license.
- Flex Shared: one license = one shared Cloud PC; one user connected at a time; user data deleted at sign-out and the Cloud PC released for the next user.
- Flex licenses are pooled at the tenant level, not assigned to users (the admin center shows zero assigned users).
- The concurrency buffer applies to Dedicated only (not Shared, not GPU-enabled Cloud PCs).
- Access from Windows, Mac, iOS and Android via browser and app.

## Cloud Apps facts used (Microsoft Learn, Dec 18, 2026)

- Cloud Apps runs on Windows 365 Flex Cloud PCs in Shared mode and requires Flex licenses.
- Admins set the provisioning policy's Experience to "Access only apps". Start-menu apps on the image are discovered and published (Ready to publish → Publishing → Published). Apps can also be added by file path.
- Users open published apps in Windows App.
- Maximum active Cloud App sessions per provisioning policy = Flex licenses assigned to that policy. Monitor with the Connected Windows 365 Flex Cloud PCs report.
- A published app can open other apps on the Cloud PC. Optional User Experience Sync keeps app settings and data between sessions.

## Conflicts and items still to verify

1. **User Experience Sync (UES):** Learn documents optional UES for Shared mode, which keeps app data and Windows settings in the cloud. Per the brief, it is kept out of the basic story and mentioned only in presenter detail. Verify current availability before demonstrating it.
2. **Concurrency buffer amount:** Learn says the buffer allows exceeding the maximum "a limited number of times per day" but gives no number on the pages reviewed. The app does not quantify it.
3. **Shared mode availability:** currently listed as Azure Global Cloud only. Check this for government or sovereign-cloud customers.
4. **Enterprise licensing wording:** the Windows 365 overview describes per-user licensing in general terms. The app's one-license-per-Cloud-PC model is labeled as a simplified example. Confirm the wording you want with your licensing team.
5. **"Windows 365 Frontline" naming:** current Learn pages use "Windows 365 Flex". Older customer material may still say "Frontline".
6. **Cloud Apps details not on Learn:** how many apps one person can open within a single Cloud App session, whether Cloud Apps can be opened from a browser, and sign-out cleanup specific to Cloud Apps. The demo reuses the Flex Shared sign-out behavior.
7. **Report name corrected:** the presenter notes now name the "Connected Windows 365 Flex Cloud PCs report", as documented. The earlier wording "connection hourly report and concurrency alert" was not verified.
8. **Client capability differences:** the app states only that "experience varies by client app and device". Add specifics only after checking the current client feature comparison.
