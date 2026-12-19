import type { EquipmentSlot, StatKey } from "@arise/shared";

export const WIDE_STATUS_BREAKPOINT = 760;

export interface StatusAttributeMeta {
  readonly key: StatKey;
  readonly label: string;
  readonly shortLabel: string;
}

/** Ordered attributes matching the 2-column Status panel grid. */
export const STATUS_ATTRIBUTES_LEFT: ReadonlyArray<StatusAttributeMeta> = [
  { key: "strength", label: "STRENGTH", shortLabel: "STR" },
  { key: "agility", label: "AGILITY", shortLabel: "AGI" },
  { key: "sense", label: "SENSE", shortLabel: "SEN" },
];

export const STATUS_ATTRIBUTES_RIGHT: ReadonlyArray<StatusAttributeMeta> = [
  { key: "vitality", label: "VITALITY", shortLabel: "VIT" },
  { key: "intelligence", label: "INTELLIGENCE", shortLabel: "INT" },
];

export const LEFT_EQUIPMENT_SLOTS: ReadonlyArray<{ slot: EquipmentSlot; label: string }> = [
  { slot: "HELMET", label: "HEAD" },
  { slot: "ARMOR", label: "CHEST" },
  { slot: "GAUNTLETS", label: "HANDS" },
  { slot: "BOOTS", label: "FEET" },
];

export const RIGHT_EQUIPMENT_SLOTS: ReadonlyArray<{ slot: EquipmentSlot; label: string }> = [
  { slot: "WEAPON_MAIN", label: "MAIN" },
  { slot: "WEAPON_SUB", label: "SUB" },
  { slot: "NECKLACE", label: "NECK" },
  { slot: "RING", label: "RING" },
];

/** Returns true when viewport width supports the side-by-side equipment + status layout. */
export function isWideStatusLayout(width: number): boolean {
  return width >= WIDE_STATUS_BREAKPOINT;
}

/** Safely clamps a current/max vital ratio into `[0, 1]` for progress bars. */
export function calculateVitalRatio(current: number, max: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(max) || max <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, current / max));
}
