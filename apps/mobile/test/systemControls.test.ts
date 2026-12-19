import { SYSTEM_SEMANTIC_COLORS } from "@arise/shared";
import { describe, expect, it } from "vitest";
import {
  BUTTON_TONES,
  SYSTEM_BUTTON_THEMES,
  parseSemanticSegments,
} from "../src/components/system/semanticText";

describe("semantic text parser & button themes", () => {
  it("parses inline semantic tags into colored segments", () => {
    const segments = parseSemanticSegments("[WELCOME, [[green:PLAYER]].]");
    expect(segments).toEqual([
      { text: "[WELCOME, " },
      { text: "PLAYER", color: SYSTEM_SEMANTIC_COLORS.neonGreen },
      { text: ".]" },
    ]);
  });

  it("handles multiple adjacent tags and preserves unknown tags safely", () => {
    const segments = parseSemanticSegments(
      "[[red:PENALTY]] QUEST: [[gold:SURVIVE.]] [[unknown:RAW]]",
    );
    expect(segments).toEqual([
      { text: "PENALTY", color: SYSTEM_SEMANTIC_COLORS.crimsonRed },
      { text: " QUEST: " },
      { text: "SURVIVE.", color: SYSTEM_SEMANTIC_COLORS.amberGold },
      { text: " [[unknown:RAW]]" },
    ]);
    expect(parseSemanticSegments("")).toEqual([]);
  });

  it("defines complete gradient, border, and bracket specs for every button tone", () => {
    for (const tone of BUTTON_TONES) {
      const spec = SYSTEM_BUTTON_THEMES[tone];
      expect(spec.gradient).toHaveLength(2);
      expect(spec.borderColor).toMatch(/^#[0-9A-F]{6}$/i);
      expect(spec.bracketColor).toMatch(/^#[0-9A-F]{6}$/i);
      expect(spec.textColor).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });
});
