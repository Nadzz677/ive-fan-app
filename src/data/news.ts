import type { NewsItem } from "@/types";
import { getNewsImage } from "@/data/imageAssets";

export const newsItems: NewsItem[] = [
  {
    id: "renegade-pubg-collab",
    category: "Release",
    title: "IVE × PUBG 'THE SQUAD' Single 'RENEGADE' Out Now",
    date: "2026-12-02",
    summary:
      "IVE teams up with PUBG for the global collaboration project 'THE SQUAD', dropping the high-energy single 'RENEGADE' ahead of its PUBG UNITED 2026 live debut in Istanbul.",
    details: [
      "Released globally on December 2, 2026 alongside the official 'THE SQUAD | IVE - Renegade' Music Video.",
      "Rolls out in-game across PUBG PC (Dec 2), PUBG Mobile (Dec 7), and Console (Dec 10).",
      "Set for its first live stage at the PUBG UNITED 2026 Opening Ceremony in Istanbul on December 11.",
    ],
    get image() {
      return getNewsImage("renegade-pubg-collab");
    },
    tag: "Collab",
  },
  {
    id: "mma-2026-5-wins",
    category: "Official",
    title: "IVE Sweeps 5 Trophies Including Song of the Year at MMA 2026",
    date: "2026-11-15",
    summary:
      "IVE dominated the 2026 Melon Music Awards at Gocheok Sky Dome with 5 wins—claiming the Daesang for Best Song of the Year with 'BANG BANG'.",
    details: [
      "Won Best Song of the Year (Daesang) and Best Music Video of the Year for 'BANG BANG'.",
      "Also took home TOP10, Global TOP10, and Best Group (Female) trophies.",
      "Delivered a special Day 2 medley featuring 'Dear. Cupid', 'BANG BANG', and 'Looks Can Kill'.",
    ],
    get image() {
      return getNewsImage("mma-2026-5-wins");
    },
    tag: "Awards",
  },
  {
    id: "looks-can-kill-release",
    category: "Release",
    title: "5th Mini Album 'Looks Can Kill' & Girl Hero Concept Released",
    date: "2026-10-26",
    summary:
      "IVE returns with their 5th Korean EP 'Looks Can Kill', unveiling a bold 'Girl Hero' alter-ego concept with Rei contributing to the title track's rap-making.",
    details: [
      "Title track 'Looks Can Kill' blends energetic electronic dance-pop with gritty basslines and dynamic drums.",
      "6-track EP featuring 'Mirror Mirror', 'SNAKESKIN', 'CRUMBS', 'Girls Girls Girls', and 'Glow Motion'.",
      "Concept teasers reimagined the six members as color-coded heroes across Seoul landmarks.",
    ],
    get image() {
      return getNewsImage("looks-can-kill-release");
    },
    tag: "Comeback",
    albumId: "looks-can-kill",
  },
  {
    id: "show-what-i-am-tour",
    category: "Tour & Live",
    title: "2nd World Tour 'SHOW WHAT I AM' Hits Global Arenas & Domes",
    date: "2026-09-20",
    summary:
      "IVE's 2nd world tour 'SHOW WHAT I AM' swept across Asia, Oceania, and North America—from Kyocera Dome Osaka and Axiata Arena to Kia Forum in Los Angeles.",
    details: [
      "Anchored by smash hits from 'REVIVE+' including 6th career PAK single 'BANG BANG' and 'BLACKHOLE'.",
      "Sold-out arena and dome stops across Kuala Lumpur, Osaka, Singapore, Sydney, Toronto, and Los Angeles.",
      "Showcased individual member solo stages alongside live band rearrangements.",
    ],
    get image() {
      return getNewsImage("show-what-i-am-tour");
    },
    tag: "World Tour",
    albumId: "revive-plus",
  },
  {
    id: "lucid-dream-jp-ep",
    category: "Release",
    title: "4th Japanese EP 'LUCID DREAM' Drops Across Japan & Worldwide",
    date: "2026-05-27",
    summary:
      "IVE released their 4th Japanese EP 'LUCID DREAM', pairing new original Japanese tracks like 'Fashion' and 'JIGSAW' with Japanese versions of 'REBEL HEART' and 'ATTITUDE'.",
    details: [
      "Released May 27, 2026 with dreamy pastel visuals and shimmering synth-pop production.",
      "Includes original Japanese tracks 'LUCID DREAM', 'Fashion', and 'JIGSAW'.",
      "Also features Japanese versions of 'REBEL HEART', 'ATTITUDE', and 'Thank U'.",
    ],
    get image() {
      return getNewsImage("lucid-dream-jp-ep");
    },
    tag: "Japan EP",
    albumId: "lucid-dream",
  },
];
