import { SYSTEM_PANEL_THEMES, type PanelVariant } from "@arise/shared";

export const CORNER_POSITIONS = ["topLeft", "topRight", "bottomLeft", "bottomRight"] as const;
export type CornerPosition = (typeof CORNER_POSITIONS)[number];

export const HEADER_BADGE_TYPES = ["alert", "message", "reward", "skills", "inventory"] as const;
export type HeaderBadgeType = (typeof HEADER_BADGE_TYPES)[number];

export const TOP_CREST_VARIANTS = ["standard", "winged"] as const;
export type TopCrestVariant = (typeof TOP_CREST_VARIANTS)[number];

export interface CornerTransformSpec {
  readonly scaleX: 1 | -1;
  readonly scaleY: 1 | -1;
}

/**
 * Pure mirror transforms so one canonical top-left Celtic-knot SVG
 * renders identically across all four panel corners.
 */
export const CORNER_TRANSFORMS: Record<CornerPosition, CornerTransformSpec> = {
  topLeft: { scaleX: 1, scaleY: 1 },
  topRight: { scaleX: -1, scaleY: 1 },
  bottomLeft: { scaleX: 1, scaleY: -1 },
  bottomRight: { scaleX: -1, scaleY: -1 },
};

/** Resolves ornament stroke/glow colors from the shared System panel theme. */
export function getOrnamentPalette(variant: PanelVariant) {
  const theme = SYSTEM_PANEL_THEMES[variant];
  return {
    stroke: theme.ornamentColor,
    highlight: theme.headerHairlineColor,
    badgeBg: theme.badgeBg,
    badgeBorder: theme.badgeBorder,
    divider: theme.dividerColor,
  };
}
