<div align="center">

<img src="public/icon-192.png" alt="IVE: Dive Archive App Icon" width="118" height="118" />

# IVE: Dive Archive

**A mobile-first fan archive and music-discovery experience dedicated to IVE — built by a DIVE, for DIVEs.**

<br />

[![Download Android APK](https://img.shields.io/badge/DOWNLOAD_ANDROID_APK-v1.0.0_RELEASE-5ce1b8?style=for-the-badge&logo=android&logoColor=000000)](https://github.com/Nadzz677/ive-fan-app/releases/latest)
[![Download iOS IPA](https://img.shields.io/badge/DOWNLOAD_IOS_IPA-v1.0.0_SIDELOAD-c9c4f6?style=for-the-badge&logo=apple&logoColor=000000)](https://github.com/Nadzz677/ive-fan-app/releases/latest)
[![Capacitor](https://img.shields.io/badge/Capacitor-8_Mobile-119EFF?style=for-the-badge&logo=capacitor&logoColor=ffffff)](https://capacitorjs.com)

<br />

> **[Tap Here to Download Android APK & iOS IPA (`v1.0.0`)](https://github.com/Nadzz677/ive-fan-app/releases/latest)**

</div>

---

## Overview

**IVE: Dive Archive** brings IVE's discography, member profiles, era aesthetics, and music discovery together in a sleek mobile app. Designed to feel like a dedicated K-pop streaming and fandom companion rather than a generic webpage, it pairs glassmorphism UI and smooth micro-interactions with album-inspired **Living Era Themes**—while syncing live UI, bug-fix, and catalog updates seamlessly without requiring constant reinstalls.

> **Project Status:** Currently in pre-release development (`v1.0.0`). Features, catalog entries, and polish are continuously evolving before wider public release.

---

## What's New (Latest Updates)

- **Latest 2026 IVE News Sync:** Replaced older archive dispatches with the 5 newest IVE milestones—starting with the **IVE × PUBG `RENEGADE` (`THE SQUAD`)** collaboration, **MMA 2026 5-Award Sweep**, **`Looks Can Kill` EP**, **`SHOW WHAT I AM` World Tour**, and **`LUCID DREAM` Japanese EP**.
- **Flagship Mobile UI & Tour Replay Fix:** Added collapsing frosted-glass sticky headers & subtle portrait parallax on Member/Album pages, interactive **3D Holographic Photocard** inspection, **Play + Shuffle** album bar & **Up Next** queue sheet, dynamic blurred artwork backdrop in the Expanded Player, velocity swipe-to-dismiss + micro-haptics, and fixed the Welcome Tour replay overlay positioning.
- **Refined Mini-Player:** Redesigned the docked mini-player with a softer rounded-glass card, cleaner 2-line track title and `IVE • Album` hierarchy, and 3 uncluttered controls (Favorite, circular glass Play/Pause, Next).
- **Deep Performance & Security Hardening:** Added a root O(1) `CatalogProvider`, multiplexed user listeners, mobile vendor chunking, hardened URL/SSRF validation, CSP headers, `firestore.rules`, Android WebView bridge, and Admin Console auth/data integrity.

<details>
<summary><strong>Changelog History</strong> — View brief summaries of past updates</summary>

<br />

- **Dec 3, 2026 — Latest 2026 IVE News & App Showcase:** Updated README with a 7-slide App Showcase gallery and refreshed Latest News with 5 recent 2026 updates (PUBG `'RENEGADE'`, MMA 2026, `'Looks Can Kill'`, `'SHOW WHAT I AM'` Tour, and `'LUCID DREAM'`).
- **Dec 2, 2026 — Flagship Mobile UI & Welcome Tour Fix:** Added collapsing sticky headers, 3D touch-tilt holo Photocard viewer, Album Play/Shuffle & Up Next queue drawer, dynamic Now-Playing artwork backdrop, velocity swipe-to-dismiss + micro-haptics, unified glass card styling, and fixed Welcome Tour replay overlay positioning.
- **Dec 1, 2026 — Refined Mini-Player:** Streamlined the docked mini-player with a cleaner 2-line layout and 3 focused controls (Favorite, circular glass Play/Pause, Next).
- **Dec 1, 2026 — Members, Player & Header Polish:** Removed `NO.` badges and corner favorite buttons from member cards/profiles, sized down member names to prevent truncation, fixed the `0:00` progress bar white-glow artifact, kept a single minimize button in fullscreen lyrics, and scaled down page headers.
- **Dec 1, 2026 — Full Audit, Performance & Security Hardening:** Eliminated re-render storms (`CatalogProvider`, isolated progress scrubbers, multiplexed user listener), split admin uploads & vendor chunks out of the fan bundle, hardened URL/CSP/Firestore/Android bridge/CI security, fixed Admin Console auth & catalog data-integrity bugs, and cleaned dead code to 0 ESLint warnings.
- **Nov 30, 2026 — Information & Legal Declutter:** Removed eyebrow/date small headers across all 5 Information & Legal modals and tightened copy into clean, readable glass cards.
- **Nov 30, 2026 — Player Dock & Music Tab Polish:** Added **Liquid Glass** transport controls, **`B-sides`** filter pill, removed song/live-audio clutter badges and the redundant **Every album** filter bar.
- **Nov 29–30, 2026 — Performance, Safe-Area & Audit Log:** Added 60fps route transitions, eager member/album image preloading, top status-bar scrim & safe-area fixes, cleaner Home section headers, and an admin-only **Audit Log** (including Sign-In/Sign-Out tracking).
- **Nov 29, 2026 — Official MV Player & Visual Redesign:** Embedded official IVE / Starship **YouTube MV** playback directly inside the full-screen player, refreshed app-wide typography, and streamlined the Home feed (**The Six Members**, **Latest Updates**, rotating **Featured Release**, and **Next Celebration**).
- **Nov 2026 — Hardened Mobile Builds & Zero-Touch Live Updates:** Added signed/hardened **Android APK** and **iOS IPA** CI/CD releases alongside automatic over-the-air bundle syncing on app launch.

</details>

---

## App Showcase

<div align="center">

|                                  Your Ultimate IVE Fan Archive                                   |                                    Meet All Six Members Up Close                                    |                                   Every Era, Organized by Year                                    |                                   Stream Every Era & B-Side                                   |
| :----------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/showcase-home.jpg" alt="Your ultimate IVE fan archive" width="205" /> | <img src="docs/screenshots/showcase-members.jpg" alt="Meet all six members up close" width="205" /> | <img src="docs/screenshots/showcase-albums.jpg" alt="Every era, organized by year" width="205" /> | <img src="docs/screenshots/showcase-music.jpg" alt="Stream every era & B-side" width="205" /> |

<br />

|                                   Immersive Player & Sleek Controls                                    |                                     Official MVs & Bilingual Lyrics                                     |                                   12 Living Album Era Themes                                    |
| :----------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/showcase-player.jpg" alt="Immersive player & sleek controls" width="225" /> | <img src="docs/screenshots/showcase-mv-lyrics.jpg" alt="Official MVs & bilingual lyrics" width="225" /> | <img src="docs/screenshots/showcase-themes.jpg" alt="12 living album era themes" width="225" /> |

</div>

---

## Installation & Security

### Android (`.apk`)

1. Open the **[Latest GitHub Release](https://github.com/Nadzz677/ive-fan-app/releases/latest)** and download **`IVE-Dive-Archive-v1.0.0.apk`**.
2. If prompted by Android, allow installation from your trusted browser or file manager and install normally.

### iPhone & iPad (`.ipa` Sideload or Safari Home Screen)

- **Option A — Sideload `.ipa`:** Download **`IVE-Dive-Archive-v1.0.0-unsigned.ipa`** from the **[Latest GitHub Release](https://github.com/Nadzz677/ive-fan-app/releases/latest)** and install using **AltStore**, **SideStore**, or **Sideloadly**.
- **Option B — Instant Full-Screen Web App:** Open the app in **Safari**, tap **Share**, and choose **Add to Home Screen** for a full-screen launcher icon with zero sideloading required.

### Integrity & Hardening

- **Verify Integrity (Optional):** Every release includes `.sha256` checksum files so you can confirm the `.apk` and `.ipa` were not modified.
- **Hardened by Design:** Enforces HTTPS-only connections, system-trusted certificates only, disabled backup extraction, strict origin isolation, disabled remote debugging, and signed Android APK verification.

---

## Features

| Feature                       | Highlights                                                                                                                                                                                                                                                                      |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **12 Living Era Themes**      | Switch between the signature midnight-violet palette and **11 album-inspired era themes** with smooth radial theme transitions.                                                                                                                                                 |
| **Music Player, MV & Lyrics** | Embedded **YouTube** audio & **Official MV** playback from official IVE / Starship channels, featuring a persistent mini-player, full-screen expanded player, lock-screen media controls, shuffle/repeat queue, and **Original + Romanized lyrics** (referenced from AZLyrics). |
| **2021–2026 Discography**     | Browse Korean, Japanese, and global releases with rich album artwork, release metadata, tracklists, and quick play actions.                                                                                                                                                     |
| **6 Member Dossiers**         | Dedicated profiles for **An Yujin, Gaeul, Rei, Jang Wonyoung, Liz, and Leeseo** with interactive cards and live next-birthday countdowns.                                                                                                                                       |
| **Latest News Dispatches**    | Curated feed of IVE comebacks, milestones, and updates right from the Home screen.                                                                                                                                                                                              |
| **Saved Favorites**           | Save your favorite tracks and playback preferences across sessions seamlessly.                                                                                                                                                                                                  |
| **Instant Live Updates**      | New songs, eras, news, and UI improvements sync automatically when you open the app.                                                                                                                                                                                            |

---

## Media & Lyrics

| Category           | Source                                                                  |
| :----------------- | :---------------------------------------------------------------------- |
| **Media & Lyrics** | YouTube IFrame API (Official IVE / Starship embeds), AZLyrics reference |

---

## About the Developer

Made with love by **[@Nadzz677](https://github.com/Nadzz677)** — a 19-year-old developer and fellow DIVE who built this archive purely out of passion to help fans and newcomers explore IVE's eras, members, discography, and lyrics in one place.

- **GitHub:** [@Nadzz677](https://github.com/Nadzz677)
- **Contact / Takedown Requests:** `nadzhaa254@gmail.com`

---

## Copyright & Fan Disclaimer

- **Non-Commercial Fan Project:** **IVE: Dive Archive** is an unofficial, non-profit fan project and is **not affiliated with, endorsed by, or sponsored by** IVE, Starship Entertainment, Kakao Entertainment, Columbia Records, or Sony Music Japan.
- **Audio & Lyrics Attribution:** All music playback is streamed via official **YouTube IFrame embeds** from IVE / Starship Entertainment channels (no downloadable audio files are hosted or distributed). Original and Romanized lyrics are referenced from **AZLyrics** for personal fandom enjoyment and educational reference.
- **Support IVE Officially:** Playback in this app does **not** count toward official Korean or global music charts or music-show voting. Please continue supporting IVE on official platforms!
