import { SYSTEM_SEMANTIC_COLORS } from "@arise/shared";

export const SEMANTIC_TAG_COLORS = {
  green: SYSTEM_SEMANTIC_COLORS.neonGreen,
  red: SYSTEM_SEMANTIC_COLORS.crimsonRed,
  gold: SYSTEM_SEMANTIC_COLORS.amberGold,
  violet: SYSTEM_SEMANTIC_COLORS.monarchViolet,
  magenta: SYSTEM_SEMANTIC_COLORS.monarchMagenta,
  cyan: SYSTEM_SEMANTIC_COLORS.iceCyan,
  coral: SYSTEM_SEMANTIC_COLORS.coralOrange,
  dim: SYSTEM_SEMANTIC_COLORS.dimmedText,
} as const;

export type SemanticColorTag = keyof typeof SEMANTIC_TAG_COLORS;

export interface TextSegment {
  text: string;
  color?: string;
}

const TOKEN_REGEX = /\[\[(green|red|gold|violet|magenta|cyan|coral|dim):([^\]]+)\]\]/g;

/**
 * Parses `[[tag:content]]` inline semantic markers into colored text segments.
 * Plain text and unrecognized tokens pass through unmodified.
 */
export function parseSemanticSegments(input: string): TextSegment[] {
  if (!input) {
    return [];
  }

  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(TOKEN_REGEX)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, index) });
    }

    const tag = match[1] as SemanticColorTag;
    const content = match[2] ?? "";
    segments.push({
      text: content,
      color: SEMANTIC_TAG_COLORS[tag],
    });

    lastIndex = index + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex) });
  }

  return segments;
}

export const BUTTON_TONES = ["primary", "secondary", "danger", "monarch"] as const;
export type SystemButtonTone = (typeof BUTTON_TONES)[number];

export interface ButtonToneSpec {
  readonly gradient: readonly [string, string];
  readonly borderColor: string;
  readonly bracketColor: string;
  readonly glowColor: string;
  readonly textColor: string;
}

export const SYSTEM_BUTTON_THEMES: Record<SystemButtonTone, ButtonToneSpec> = {
  primary: {
    gradient: ["rgba(24, 96, 128, 0.85)", "rgba(12, 46, 78, 0.92)"],
    borderColor: "#E2E8F0",
    bracketColor: "#FFFFFF",
    glowColor: "rgba(103, 232, 249, 0.65)",
    textColor: "#FFFFFF",
  },
  secondary: {
    gradient: ["rgba(14, 74, 110, 0.72)", "rgba(8, 34, 66, 0.88)"],
    borderColor: "#38BDF8",
    bracketColor: "#67E8F9",
    glowColor: "rgba(56, 189, 248, 0.45)",
    textColor: "#F8FAFC",
  },
  danger: {
    gradient: ["rgba(127, 29, 29, 0.82)", "rgba(69, 10, 10, 0.92)"],
    borderColor: "#EF4444",
    bracketColor: "#FCA5A5",
    glowColor: "rgba(239, 68, 68, 0.55)",
    textColor: "#FEF2F2",
  },
  monarch: {
    gradient: ["rgba(107, 33, 168, 0.82)", "rgba(38, 12, 74, 0.92)"],
    borderColor: "#A855F7",
    bracketColor: "#E879F9",
    glowColor: "rgba(168, 85, 247, 0.7)",
    textColor: "#F3E8FF",
  },
};
