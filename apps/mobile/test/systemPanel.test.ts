import { SYSTEM_PANEL_THEMES, SYSTEM_SEMANTIC_COLORS } from "@arise/shared";
import { describe, expect, it } from "vitest";
import { resolvePanelSpec } from "../src/components/system/panelUtils";

describe("SystemPanel spec resolver", () => {
  it("defaults to BLUE theme with standard crest, corner ornaments, and non-inset body", () => {
    const spec = resolvePanelSpec({ title: "ALARM", badge: "alert" });
    expect(spec.theme).toBe(SYSTEM_PANEL_THEMES.BLUE);
    expect(spec.hasHeader).toBe(true);
    expect(spec.showCrest).toBe(true);
    expect(spec.crestStyle).toBe("standard");
    expect(spec.showOrnaments).toBe(true);
    expect(spec.insetBody).toBe(false);
    expect(spec.showMonarchRails).toBe(false);
  });

  it("enables Monarch purple rails, winged crest, and inset frame for MONARCH variant", () => {
    const spec = resolvePanelSpec({ variant: "MONARCH", title: "STATUS" });
    expect(spec.theme).toBe(SYSTEM_PANEL_THEMES.MONARCH);
    expect(spec.showMonarchRails).toBe(true);
    expect(spec.crestStyle).toBe("winged");
    expect(spec.insetBody).toBe(true);
    expect(spec.monarchRailPrimary).toBe(SYSTEM_SEMANTIC_COLORS.monarchViolet);
    expect(spec.monarchRailCore).toBe(SYSTEM_SEMANTIC_COLORS.monarchMagenta);
  });

  it("supports headerless inspection cards and EMERALD theme", () => {
    const spec = resolvePanelSpec({ variant: "EMERALD", showCrest: false });
    expect(spec.theme).toBe(SYSTEM_PANEL_THEMES.EMERALD);
    expect(spec.hasHeader).toBe(false);
    expect(spec.showCrest).toBe(false);
    expect(spec.showOrnaments).toBe(true);
  });
});
