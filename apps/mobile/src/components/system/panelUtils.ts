import {
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  type PanelThemeSpec,
  type PanelVariant,
} from "@arise/shared";
import type { HeaderBadgeType, TopCrestVariant } from "./ornamentUtils";

export interface SystemPanelConfig {
  variant?: PanelVariant;
  title?: string;
  badge?: HeaderBadgeType;
  crestStyle?: TopCrestVariant;
  showCrest?: boolean;
  showOrnaments?: boolean;
  insetBody?: boolean;
  showMonarchRails?: boolean;
}

export interface ResolvedPanelSpec {
  theme: PanelThemeSpec;
  hasHeader: boolean;
  showCrest: boolean;
  crestStyle: TopCrestVariant;
  showOrnaments: boolean;
  insetBody: boolean;
  showMonarchRails: boolean;
  monarchRailPrimary: string;
  monarchRailCore: string;
}

/**
 * Resolves theme colors, Monarch energy rails, crest style, and inset surface
 * options for the reusable SystemPanel shell.
 */
export function resolvePanelSpec(config: SystemPanelConfig): ResolvedPanelSpec {
  const variant = config.variant ?? "BLUE";
  const theme = SYSTEM_PANEL_THEMES[variant];
  const hasHeader = typeof config.title === "string" && config.title.trim().length > 0;

  return {
    theme,
    hasHeader,
    showCrest: config.showCrest ?? true,
    crestStyle: config.crestStyle ?? (variant === "MONARCH" ? "winged" : "standard"),
    showOrnaments: config.showOrnaments ?? variant !== "MONARCH",
    insetBody: config.insetBody ?? variant === "MONARCH",
    showMonarchRails: config.showMonarchRails ?? variant === "MONARCH",
    monarchRailPrimary: SYSTEM_SEMANTIC_COLORS.monarchViolet,
    monarchRailCore: SYSTEM_SEMANTIC_COLORS.monarchMagenta,
  };
}
