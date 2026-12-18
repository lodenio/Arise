import { describe, expect, it } from "vitest";
import {
  ITEM_CLASS_COLORS,
  ItemClassSchema,
  PANEL_VARIANTS,
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  TIMER_URGENCY_COLORS,
  TimerUrgencySchema,
} from "../src";

describe("System UI design tokens", () => {
  it("defines complete BLUE, EMERALD, and MONARCH (purple) panel themes", () => {
    expect(PANEL_VARIANTS).toEqual(["BLUE", "EMERALD", "MONARCH"]);

    for (const variant of PANEL_VARIANTS) {
      const theme = SYSTEM_PANEL_THEMES[variant];
      expect(theme.id).toBe(variant);
      expect(theme.gradientColors).toHaveLength(3);
      expect(theme.headerBandGradient).toHaveLength(3);
      expect(theme.borderColor).toMatch(/^#[0-9A-F]{6}$/i);
    }

    // Monarch theme must retain violet/purple aura and ice-cyan inner hairline
    expect(SYSTEM_PANEL_THEMES.MONARCH.borderColor).toBe("#A855F7");
    expect(SYSTEM_PANEL_THEMES.MONARCH.headerHairlineColor).toBe("#BAE6FD");
  });

  it("maps every item class and timer urgency state", () => {
    for (const itemClass of ItemClassSchema.options) {
      expect(ITEM_CLASS_COLORS[itemClass]).toMatch(/^#[0-9A-F]{6}$/i);
    }

    for (const urgency of TimerUrgencySchema.options) {
      const spec = TIMER_URGENCY_COLORS[urgency];
      expect(spec.ring).toMatch(/^#[0-9A-F]{6}$/i);
      expect(spec.glow).toMatch(/^#[0-9A-F]{6}$/i);
      expect(spec.label.length).toBeGreaterThan(0);
    }
  });

  it("uses explicit weight-encoded font family names for cross-platform RN safety", () => {
    const fontValues = Object.values(SYSTEM_FONTS);
    expect(new Set(fontValues).size).toBe(fontValues.length);

    for (const fontName of fontValues) {
      expect(fontName).toMatch(/_(400Regular|500Medium|600SemiBold|700Bold)$/);
    }

    for (const preset of Object.values(SYSTEM_TYPOGRAPHY)) {
      expect(fontValues).toContain(preset.fontFamily);
      expect(preset.lineHeight).toBeGreaterThan(preset.fontSize);
    }

    expect(SYSTEM_SEMANTIC_COLORS.monarchViolet).toBe("#A855F7");
  });
});
