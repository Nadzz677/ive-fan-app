export type LegalDocId = "developer" | "faq" | "copyright" | "terms" | "privacy";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocument {
  id: Exclude<LegalDocId, "faq">;
  title: string;
  subtitle: string;
  sections: LegalSection[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const LEGAL_META = {
  appName: "IVE: Dive Archive",
  creator: "Nadzz677",
  githubUrl: "https://github.com/Nadzz677",
  contactEmail: "nadzhaa254@gmail.com",
  version: "1.0.0",
} as const;

export const LEGAL_DOCUMENTS: Record<Exclude<LegalDocId, "faq">, LegalDocument> = {
  developer: {
    id: "developer",
    title: "About the Developer",
    subtitle: "Built independently by a fellow DIVE to celebrate IVE's music and eras.",
    sections: [
      {
        title: "Made by a DIVE, for DIVEs",
        paragraphs: [
          "Designed and built independently by Nadzz677 — a 19-year-old developer and fellow DIVE — as a clean, distraction-free home to explore IVE's eras, members, discography, and lyrics.",
        ],
      },
      {
        title: "What This Archive Offers",
        bullets: [
          "Complete 2021–2026 Korean, Japanese, and global discography in one editorial space.",
          "12 Living Era color palettes, 6 member dossiers, and Original & Romanized lyrics.",
          "100% passion-driven — zero ads, zero paywalls, and zero commercial profit.",
        ],
      },
    ],
  },

  copyright: {
    id: "copyright",
    title: "Copyright & Fan Disclaimer",
    subtitle:
      "Independent non-commercial fan archive — all rights belong to their rightful owners.",
    sections: [
      {
        title: "Non-Affiliation",
        paragraphs: [
          "IVE: Dive Archive is an unofficial, non-commercial fan project and is not affiliated with, endorsed by, or connected to IVE, Starship Entertainment, Kakao Entertainment, Columbia Records, or Sony Music Japan.",
        ],
      },
      {
        title: "Artist & Media Rights",
        paragraphs: [
          "All artist names, logos, album titles, artwork, concept photography, music videos, recordings, and lyrics belong exclusively to Starship Entertainment and their respective rights holders, composers, lyricists, and photographers.",
        ],
      },
      {
        title: "Music & Lyrics Sources",
        bullets: [
          "Audio & MVs: Streamed via the official YouTube IFrame API from official IVE and Starship Entertainment channels (subject to YouTube's Terms of Service).",
          "Lyrics: Original and Romanized lyrics are referenced from AZLyrics for non-commercial fan sing-along and language appreciation.",
          "No Downloads: Completely free with zero ads, zero revenue, and no downloadable audio files.",
        ],
      },
      {
        title: "Support IVE Officially",
        paragraphs: [
          "Playback here does not count toward Melon, Genie, Spotify, Apple Music, or music-show charts. Please continue supporting IVE directly on official platforms.",
        ],
      },
      {
        title: "Takedown & Attribution",
        paragraphs: [
          "Rights holders or authorized representatives requesting removal or credit updates for any image, lyric, or media link can email nadzhaa254@gmail.com for prompt action within 24–48 hours.",
        ],
      },
    ],
  },

  terms: {
    id: "terms",
    title: "Terms & Conditions",
    subtitle: "How IVE: Dive Archive works and how it may be used.",
    sections: [
      {
        title: "Overview",
        paragraphs: [
          "By using IVE: Dive Archive on web or mobile, you agree to these terms. This app is provided as-is for personal, non-commercial fan discovery.",
        ],
      },
      {
        title: "What This App Provides",
        bullets: [
          "Discography browser, 6 member dossiers, birthday countdowns, and curated news dispatches.",
          "12 Living Era themes with an embedded YouTube music & MV player and lyrics viewer.",
          "Automatic syncing for your Favorites, selected era theme, and playback preferences.",
        ],
      },
      {
        title: "Limitations",
        bullets: [
          "Not an official agency channel — does not sell merchandise, tickets, or memberships.",
          "Does not provide downloadable audio files or count toward official streaming charts.",
          "Third-party YouTube embeds and external media links depend on their respective hosts.",
        ],
      },
      {
        title: "Acceptable Use",
        bullets: [
          "Use strictly for personal, non-commercial fandom enjoyment and reference.",
          "Do not scrape, resell, redistribute, or present this app as an official Starship product.",
        ],
      },
    ],
  },

  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    subtitle: "No sign-up, no ads, and zero personal data collected from fans.",
    sections: [
      {
        title: "Zero Personal Data",
        paragraphs: [
          "We never ask fan users for names, emails, phone numbers, locations, or passwords. There are no user profiles, ads, or third-party ad trackers.",
        ],
      },
      {
        title: "Anonymous Sync & Local Storage",
        bullets: [
          "Anonymous Sync: Google Firebase assigns a random anonymous device ID when online solely to sync your Favorites, Era Theme, and playback preferences.",
          "On-Device Storage: Stores your Welcome Tour status, theme, favorites, playback settings, and last-played track (when 'Remember last session' is enabled).",
        ],
      },
      {
        title: "Third-Party Services",
        bullets: [
          "Google Cloud / Firebase: Live catalog hosting and anonymous preference sync.",
          "YouTube IFrame API: Embedded official audio/MV playback governed by Google's Privacy Policy.",
          "Google Fonts & External Image CDNs: Interface typography and artwork loaded with no-referrer protection.",
        ],
      },
      {
        title: "Your Controls",
        paragraphs: [
          "Toggle off 'Remember last session' in Settings anytime, or clear app/browser storage (or uninstall) to wipe all local data and reset your anonymous session.",
        ],
      },
    ],
  },
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "official",
    question: "Is this an official Starship Entertainment app?",
    answer:
      "No. IVE: Dive Archive is an unofficial, 100% free, ad-free fan project built by Nadzz677 for DIVEs. All artist rights belong to their rightful owners.",
  },
  {
    id: "charts",
    question: "Do streams count toward Spotify, Melon, or music-show charts?",
    answer:
      "No. Playback here is for personal discovery only. Please stream and purchase directly on Melon, Genie, Spotify, Apple Music, and YouTube Official to support IVE.",
  },
  {
    id: "sources",
    question: "Where do the music streams and lyrics come from?",
    answer:
      "Audio and MVs stream via official YouTube embeds from IVE and Starship Entertainment channels. Original and Romanized lyrics are referenced from AZLyrics.",
  },
  {
    id: "account",
    question: "Do I need an account to save Favorites and Era Themes?",
    answer:
      "No sign-up is needed. Your Favorites, theme, and playback settings save automatically on your device via an anonymous session.",
  },
  {
    id: "lyrics-sync",
    question: "Why aren't lyrics synchronized line-by-line?",
    answer:
      "Lyrics are presented as clean, scrollable Original and Romanized sheets (with fullscreen expand) rather than time-synced karaoke lines.",
  },
  {
    id: "privacy-ads",
    question: "Does this app collect personal data or show ads?",
    answer:
      "Never. Zero ads, zero paywalls, and no personal info collected — only anonymous app preferences are stored.",
  },
  {
    id: "takedown",
    question: "How do I report a bug, lyric fix, or takedown request?",
    answer:
      "Email Nadzz677 at nadzhaa254@gmail.com. Bug reports, lyric corrections, and rights-holder requests are reviewed promptly.",
  },
];
