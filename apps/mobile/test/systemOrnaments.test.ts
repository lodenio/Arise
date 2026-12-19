import { PANEL_VARIANTS, SYSTEM_PANEL_THEMES } from "@arise/shared";
import { describe, expect, it } from "vitest";
import {
  CORNER_POSITIONS,
  CORNER_TRANSFORMS,
  HEADER_BADGE_TYPES,
  TOP_CREST_VARIANTS,
  getOrnamentPalette,
} from "../src/components/system/ornamentUtils";

describe("System SVG ornament helpers", () => {
  it("defines unique mirror transforms for all four corners", () => {
    expect(CORNER_POSITIONS).toEqual(["topLeft", "topRight", "bottomLeft", "bottomRight"]);
    const serialized = CORNER_POSITIONS.map(
      (pos) => `${CORNER_TRANSFORMS[pos].scaleX},${CORNER_TRANSFORMS[pos].scaleY}`,
    );
    expect(new Set(serialized).size).toBe(4);
  });

  it("exposes all badge types and crest variants", () => {
    expect(HEADER_BADGE_TYPES).toEqual(["alert", "message", "reward", "skills", "inventory"]);
    expect(TOP_CREST_VARIANTS).toEqual(["standard", "winged"]);
  });

  it("resolves ornament palette colors cleanly for BLUE, EMERALD, and MONARCH", () => {
    for (const variant of PANEL_VARIANTS) {
      const palette = getOrnamentPalette(variant);
      const theme = SYSTEM_PANEL_THEMES[variant];
      expect(palette.stroke).toBe(theme.ornamentColor);
      expect(palette.highlight).toBe(theme.headerHairlineColor);
      expect(palette.badgeBg).toBe(theme.badgeBg);
      expect(palette.badgeBorder).toBe(theme.badgeBorder);
      expect(palette.divider).toBe(theme.dividerColor);
    }
  });
});
