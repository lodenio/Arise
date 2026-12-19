import type { ItemClass, TimerUrgency } from "../index";

/**
 * Three canonical Solo Leveling System panel themes:
 * - BLUE: Standard System windows (Alarms, Daily Quest, Status, Skills, Inventory)
 * - EMERALD: Titles, S-Rank gear, and Rune Stone inspection cards
 * - MONARCH: Shadow Monarch violet/purple energy-rail theme (late-game / Job Change)
 */
export const PANEL_VARIANTS = ["BLUE", "EMERALD", "MONARCH"] as const;
export type PanelVariant = (typeof PANEL_VARIANTS)[number];

export interface PanelThemeSpec {
  readonly id: PanelVariant;
  readonly gradientColors: readonly [string, string, string];
  readonly insetSurface: string;
  readonly borderColor: string;
  readonly outerGlowColor: string;
  readonly ornamentColor: string;
  readonly headerBandGradient: readonly [string, string, string];
  readonly headerHairlineColor: string;
  readonly titleColor: string;
  readonly bodyTextColor: string;
  readonly mutedTextColor: string;
  readonly dividerColor: string;
  readonly badgeBg: string;
  readonly badgeBorder: string;
}

export const SYSTEM_PANEL_THEMES: Record<PanelVariant, PanelThemeSpec> = {
  BLUE: {
    id: "BLUE",
    gradientColors: ["#05102E", "#0C296B", "#071842"],
    insetSurface: "rgba(3, 10, 30, 0.84)",
    borderColor: "#38BDF8",
    outerGlowColor: "rgba(56, 189, 248, 0.55)",
    ornamentColor: "#38BDF8",
    headerBandGradient: [
      "rgba(14, 116, 204, 0.15)",
      "rgba(37, 150, 243, 0.45)",
      "rgba(14, 116, 204, 0.15)",
    ],
    headerHairlineColor: "#67E8F9",
    titleColor: "#FFFFFF",
    bodyTextColor: "#F8FAFC",
    mutedTextColor: "#94A3B8",
    dividerColor: "#E2E8F0",
    badgeBg: "rgba(10, 25, 62, 0.85)",
    badgeBorder: "#E0F2FE",
  },
  EMERALD: {
    id: "EMERALD",
    gradientColors: ["#031F12", "#064023", "#042616"],
    insetSurface: "rgba(2, 20, 11, 0.86)",
    borderColor: "#22C55E",
    outerGlowColor: "rgba(34, 197, 94, 0.6)",
    ornamentColor: "#4ADE80",
    headerBandGradient: [
      "rgba(22, 163, 74, 0.18)",
      "rgba(34, 197, 94, 0.4)",
      "rgba(22, 163, 74, 0.18)",
    ],
    headerHairlineColor: "#86EFAC",
    titleColor: "#4ADE80",
    bodyTextColor: "#F0FDF4",
    mutedTextColor: "#86EFAC",
    dividerColor: "#4ADE80",
    badgeBg: "rgba(3, 28, 16, 0.9)",
    badgeBorder: "#4ADE80",
  },
  MONARCH: {
    id: "MONARCH",
    gradientColors: ["#04030D", "#12082E", "#070417"],
    insetSurface: "rgba(6, 4, 20, 0.9)",
    borderColor: "#A855F7",
    outerGlowColor: "rgba(168, 85, 247, 0.72)",
    ornamentColor: "#C084FC",
    headerBandGradient: [
      "rgba(126, 34, 206, 0.18)",
      "rgba(168, 85, 247, 0.48)",
      "rgba(126, 34, 206, 0.18)",
    ],
    headerHairlineColor: "#BAE6FD",
    titleColor: "#F3E8FF",
    bodyTextColor: "#F8FAFC",
    mutedTextColor: "#C4B5FD",
    dividerColor: "#93C5FD",
    badgeBg: "rgba(15, 7, 38, 0.92)",
    badgeBorder: "#E879F9",
  },
};

/**
 * Semantic inline keyword colors observed across the System panels.
 */
export const SYSTEM_SEMANTIC_COLORS = {
  neonGreen: "#4ADE80", // PLAYER, GOAL, LEVELED UP, stat bonuses (+55), checkmarks
  crimsonRed: "#EF4444", // WARNING!, UNREAD, PENALTY, DEBUFF, EMERGENCY QUEST
  amberGold: "#FACC15", // SURVIVE, PARALYSIS, BLEED, CLASS S, ATTACK +25
  monarchViolet: "#A855F7", // Shadow Monarch rails, DUNGEON BOSS, SECRET QUEST, RUNE STONE
  monarchMagenta: "#E879F9", // Monarch energy highlights
  iceCyan: "#67E8F9", // Active selection glow, diamond dividers, active tabs
  coralOrange: "#FB7185", // Class A potions / high-tier consumables
  pureWhite: "#FFFFFF",
  dimmedText: "rgba(226, 232, 240, 0.45)",
} as const;

/** Rank-based item title/class accent colors matching reference inspection cards. */
export const ITEM_CLASS_COLORS: Record<ItemClass, string> = {
  E: "#94A3B8",
  D: "#E2E8F0",
  C: "#38BDF8",
  B: "#4ADE80",
  A: "#FB7185",
  S: "#FACC15",
};

/** Three-state Alarm Clock colors matching the Quest Directions footer clock. */
export const TIMER_URGENCY_COLORS: Record<
  TimerUrgency,
  { readonly ring: string; readonly glow: string; readonly label: string }
> = {
  GREEN: {
    ring: "#FFFFFF",
    glow: "#22C55E",
    label: "ON TRACK",
  },
  YELLOW: {
    ring: "#FFFFFF",
    glow: "#EAB308",
    label: "TIME WARNING",
  },
  RED: {
    ring: "#FFFFFF",
    glow: "#EF4444",
    label: "CRITICAL",
  },
};

/**
 * Weight-explicit Google Font keys for React Native (Android/iOS) and Web.
 * Mapping each weight to its exact font family prevents Android from falling
 * back to Roboto when `fontWeight` is paired with a custom fontFamily.
 */
export const SYSTEM_FONTS = {
  /** Primary manhwa-style tall condensed display font (headers, alarms, titles). */
  displayBold: "BarlowCondensed_700Bold",
  displaySemiBold: "BarlowCondensed_600SemiBold",
  displayMedium: "BarlowCondensed_500Medium",
  /** Sharp geometric tech font for Anime/Monarch sublabels and dense stats. */
  techBold: "Rajdhani_700Bold",
  techSemiBold: "Rajdhani_600SemiBold",
  techRegular: "Rajdhani_500Medium",
  /** Fixed-width tabular numbers for countdowns, HP/MP bars, and [0/100] counters. */
  mono: "ShareTechMono_400Regular",
} as const;

export type SystemFontKey = keyof typeof SYSTEM_FONTS;

export const SYSTEM_TYPOGRAPHY = {
  panelTitle: {
    fontFamily: SYSTEM_FONTS.displayBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 1.5,
  },
  sectionHeading: {
    fontFamily: SYSTEM_FONTS.displayBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 1.2,
  },
  bodyDirective: {
    fontFamily: SYSTEM_FONTS.displaySemiBold,
    fontSize: 16,
    lineHeight: 21,
    letterSpacing: 0.6,
  },
  statValue: {
    fontFamily: SYSTEM_FONTS.techBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.8,
  },
  statBonus: {
    fontFamily: SYSTEM_FONTS.techSemiBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  counterMono: {
    fontFamily: SYSTEM_FONTS.mono,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.5,
  },
  buttonLabel: {
    fontFamily: SYSTEM_FONTS.displayBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 1.4,
  },
} as const;

/** Layout & grid constants matching the reference panels. */
export const SYSTEM_LAYOUT = {
  panelRadius: 4,
  panelBorderWidth: 1.5,
  cornerOrnamentSize: 36,
  topCrestWidth: 96,
  topCrestHeight: 30,
  inventoryColumns: 8,
  equipmentSlotsPerSide: 4,
  glowShadowRadius: 14,
} as const;
