import { EquipmentSlotSchema, StatKeySchema } from "@arise/shared";
import { describe, expect, it } from "vitest";
import {
  LEFT_EQUIPMENT_SLOTS,
  RIGHT_EQUIPMENT_SLOTS,
  STATUS_ATTRIBUTES_LEFT,
  STATUS_ATTRIBUTES_RIGHT,
  WIDE_STATUS_BREAKPOINT,
  calculateVitalRatio,
  isWideStatusLayout,
} from "../src/features/status/statusUtils";

describe("Status screen helpers", () => {
  it("covers all 5 core StatKeys without duplicates", () => {
    const combinedKeys = [
      ...STATUS_ATTRIBUTES_LEFT.map((s) => s.key),
      ...STATUS_ATTRIBUTES_RIGHT.map((s) => s.key),
    ];
    expect(new Set(combinedKeys)).toEqual(new Set(StatKeySchema.options));
  });

  it("covers all 8 EquipmentSlots symmetrically (4 left + 4 right)", () => {
    expect(LEFT_EQUIPMENT_SLOTS).toHaveLength(4);
    expect(RIGHT_EQUIPMENT_SLOTS).toHaveLength(4);
    const combinedSlots = [
      ...LEFT_EQUIPMENT_SLOTS.map((s) => s.slot),
      ...RIGHT_EQUIPMENT_SLOTS.map((s) => s.slot),
    ];
    expect(new Set(combinedSlots)).toEqual(new Set(EquipmentSlotSchema.options));
  });

  it("computes clamped vital ratios and responsive wide layout breakpoint", () => {
    expect(calculateVitalRatio(50, 100)).toBe(0.5);
    expect(calculateVitalRatio(250, 100)).toBe(1);
    expect(calculateVitalRatio(-10, 100)).toBe(0);
    expect(calculateVitalRatio(10, 0)).toBe(0);

    expect(isWideStatusLayout(390)).toBe(false);
    expect(isWideStatusLayout(WIDE_STATUS_BREAKPOINT)).toBe(true);
  });
});
