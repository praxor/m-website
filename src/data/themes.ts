import type { AchievementId } from "./achievements";

export type ThemeMode = "light" | "dark";

export type ThemeDefinition = {
  id: string;
  name: string;
  mode: ThemeMode;
  /** CSS background for the selector preview. */
  swatch: string;
  preview: ThemePreviewTokens;
  /** Theme is only selectable once this achievement is unlocked. */
  unlockedBy?: AchievementId;
  /** Theme is only available on these days of the given month, every year. */
  season?: ThemeSeason;
  /** During the season, this theme takes over the slot (and default role) of the theme with this id. */
  replaces?: string;
};

export type ThemeSeason = { month: number; startDay: number; endDay: number };

export const isInSeason = (season?: ThemeSeason, now = new Date()) =>
  !season ||
  (now.getMonth() + 1 === season.month &&
    now.getDate() >= season.startDay &&
    now.getDate() <= season.endDay);

export type ThemePreviewTokens = {
  bg: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  accentContrast: string;
  accent10: string;
  mutedBorder: string;
};

export const DEFAULT_THEME = "praxorian";

/** The theme currently standing in for `id` because of an active season, if any. */
export const seasonalReplacement = (id: string, now = new Date()) =>
  themes.find((t) => t.replaces === id && isInSeason(t.season, now));

export const themes: readonly ThemeDefinition[] = [
  {
    id: "praxorian-light",
    name: "Lightxorian",
    mode: "light",
    swatch: "linear-gradient(135deg,#f7f2ff 45%,#6822b3)",
    preview: {
      bg: "#f7f2ff",
      card: "#fffaff",
      text: "#28133c",
      muted: "#654b7e",
      accent: "#6822b3",
      accentContrast: "#ffffff",
      accent10: "rgba(104,34,179,.1)",
      mutedBorder: "rgba(74,16,205,.2)",
    },
  },
  {
    id: "macintoshing",
    name: "Macintoshing",
    mode: "light",
    swatch: "linear-gradient(180deg,#ffffff,#8ccaf0)",
    preview: {
      bg: "#ffffff",
      card: "#f5f5f5",
      text: "#000000",
      muted: "#333333",
      accent: "#1f78b8",
      accentContrast: "#ffffff",
      accent10: "rgba(31,120,184,.1)",
      mutedBorder: "#cccccc",
    },
  },
  {
    id: "praxor-pop",
    name: "Salted Pop Rocks",
    mode: "light",
    swatch: "linear-gradient(135deg,#ffd6ea,#b9a1e8 60%,#a9d8f5)",
    preview: {
      bg: "#fff7fc",
      card: "#ffffff",
      text: "#2d2430",
      muted: "#6f5b6d",
      accent: "#b8457f",
      accentContrast: "#ffffff",
      accent10: "rgba(242,143,189,.16)",
      mutedBorder: "#e7cde0",
    },
  },
  {
    id: "mr-cake",
    name: "Vanilla",
    mode: "light",
    swatch: "linear-gradient(135deg,#fffaf0 0%,#f3e8cb 62%,#dfaa52)",
    preview: {
      bg: "#f6f1e5",
      card: "#fffaf0",
      text: "#4c4f69",
      muted: "#6c6f85",
      accent: "#c5790d",
      accentContrast: "#ffffff",
      accent10: "rgba(223,142,29,.12)",
      mutedBorder: "#e4d9c3",
    },
  },
  {
    id: "praxorian",
    name: "Darkxorian",
    mode: "dark",
    swatch: "linear-gradient(135deg,#130623 45%,#6822b3)",
    preview: {
      bg: "#0b0614",
      card: "#130623",
      text: "#f3f0ff",
      muted: "#bfb3f5",
      accent: "#6822b3",
      accentContrast: "#ffffff",
      accent10: "rgba(104,34,179,.06)",
      mutedBorder: "rgba(74,16,205,.08)",
    },
  },
  {
    id: "berhian",
    name: "Berhian",
    mode: "dark",
    swatch: "linear-gradient(135deg,#0a1a0f 40%,#2fa84f 70%,#e0b83a)",
    preview: {
      bg: "#050e08",
      card: "#0b1a10",
      text: "#eef6e6",
      muted: "#a6c29b",
      accent: "#2fa84f",
      accentContrast: "#04110a",
      accent10: "rgba(47,168,79,.08)",
      mutedBorder: "rgba(47,168,79,.18)",
    },
  },
  {
    id: "toohi-ian",
    name: "Toohi-ian",
    mode: "dark",
    swatch: "linear-gradient(135deg,#17143d,#7c6cff 55%,#5cd1ff)",
    preview: {
      bg: "#0b0a24",
      card: "#17143d",
      text: "#f1eeff",
      muted: "#b9b3f2",
      accent: "#8b7bff",
      accentContrast: "#0b0a24",
      accent10: "rgba(139,123,255,.1)",
      mutedBorder: "rgba(139,123,255,.25)",
    },
  },
  {
    id: "amoled",
    name: "AMOLED",
    mode: "dark",
    swatch: "linear-gradient(135deg,#000000 55%,#f5f5f5)",
    preview: {
      bg: "#000000",
      card: "#050505",
      text: "#f5f5f5",
      muted: "#a8a8a8",
      accent: "#f5f5f5",
      accentContrast: "#000000",
      accent10: "rgba(255,255,255,.1)",
      mutedBorder: "rgba(255,255,255,.22)",
    },
  },
  {
    id: "matrix",
    name: "Matrix",
    mode: "dark",
    swatch: "linear-gradient(135deg,#030907 35%,#12301d 68%,#50bd73)",
    preview: {
      bg: "#030907",
      card: "#0a150e",
      text: "#e1f2e5",
      muted: "#9eb8a4",
      accent: "#59c77a",
      accentContrast: "#041009",
      accent10: "rgba(89,199,122,.1)",
      mutedBorder: "rgba(89,199,122,.22)",
    },
  },
  {
    id: "curse",
    name: "Urchin",
    mode: "dark",
    swatch: "#ff0000",
    preview: {
      bg: "#000000",
      card: "#080000",
      text: "#ff0000",
      muted: "#990000",
      accent: "#ff0000",
      accentContrast: "#000000",
      accent10: "rgba(255,0,0,.12)",
      mutedBorder: "rgba(255,0,0,.3)",
    },
  },
  {
    id: "cult",
    name: "Cornflower",
    mode: "dark",
    swatch: "linear-gradient(135deg,#020812,#061326 50%,#3872b1)",
    preview: {
      bg: "#020812",
      card: "#061326",
      text: "#dcecff",
      muted: "#7895b8",
      accent: "#3872b1",
      accentContrast: "#ffffff",
      accent10: "rgba(56,114,177,.1)",
      mutedBorder: "rgba(56,114,177,.2)",
    },
    unlockedBy: "cultbound",
  },
  {
    id: "true-fr",
    name: "Axian",
    mode: "dark",
    swatch:
      "linear-gradient(135deg,#071011 15%,#13d9f2 45%,#24e54b 72%,#ffd52a)",
    preview: {
      bg: "#071011",
      card: "#0c1a1d",
      text: "#eaf7f8",
      muted: "#93acae",
      accent: "#13d9f2",
      accentContrast: "#001113",
      accent10: "rgba(19,217,242,.12)",
      mutedBorder: "rgba(19,217,242,.2)",
    },
    unlockedBy: "trueFr",
  },
  {
    id: "rainbow",
    name: "Dark Side of the Moon",
    mode: "dark",
    swatch:
      "conic-gradient(from 0deg,#ff3b30,#ff9f0a,#ffd60a,#32d74b,#64d2ff,#0a84ff,#bf5af2,#ff375f,#ff3b30)",
    preview: {
      bg: "#050505",
      card: "#111111",
      text: "#f5f5f7",
      muted: "#c8c8ce",
      accent: "#ffffff",
      accentContrast: "#000000",
      accent10: "rgba(255,255,255,.1)",
      mutedBorder: "rgba(255,255,255,.22)",
    },
    unlockedBy: "surpriseSurprise",
  },
  {
    id: "halloween",
    name: "Halloween",
    mode: "dark",
    swatch: "linear-gradient(135deg,#050303 55%,#ff7518)",
    preview: {
      bg: "#060303",
      card: "#120a08",
      text: "#ffe6cf",
      muted: "#d99a62",
      accent: "#ff7518",
      accentContrast: "#060303",
      accent10: "rgba(255,117,24,.1)",
      mutedBorder: "rgba(255,117,24,.28)",
    },
    season: { month: 10, startDay: 24, endDay: 31 },
    replaces: "praxorian",
    unlockedBy: "happyHalloween",
  },
  {
    id: "christmas",
    name: "Christmas",
    mode: "dark",
    swatch: "linear-gradient(135deg,#090303 55%,#c72f3f)",
    preview: {
      bg: "#090303",
      card: "#16090a",
      text: "#ffe9e9",
      muted: "#d89aa0",
      accent: "#c72f3f",
      accentContrast: "#090303",
      accent10: "rgba(199,47,63,.1)",
      mutedBorder: "rgba(199,47,63,.28)",
    },
    season: { month: 12, startDay: 24, endDay: 26 },
    replaces: "praxorian",
    unlockedBy: "merryChristmas",
  },
];
