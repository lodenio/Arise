import type { PanelVariant } from "@arise/shared";
import Svg, { Circle, G, Line, Path, Polygon, Rect } from "react-native-svg";
import { getOrnamentPalette, type HeaderBadgeType } from "./ornamentUtils";

export interface HeaderBadgeProps {
  type: HeaderBadgeType;
  variant?: PanelVariant;
  size?: number;
}

/**
 * Circular header icon badge matching System panel titles
 * (`!` Alarm/Quest, Envelope Message, Cube Rewards, Sword Skills, Coin Inventory).
 */
export function HeaderBadge({ type, variant = "BLUE", size = 28 }: HeaderBadgeProps) {
  const { badgeBg, badgeBorder } = getOrnamentPalette(variant);

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Circle cx={16} cy={16} r={14} fill={badgeBg} stroke={badgeBorder} strokeWidth={1.75} />

      {type === "alert" && (
        <G stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round">
          <Line x1={16} y1={9} x2={16} y2={18.5} />
          <Circle cx={16} cy={22.5} r={1.3} fill="#FFFFFF" stroke="none" />
        </G>
      )}

      {type === "message" && (
        <G stroke="#FFFFFF" strokeWidth={1.6} strokeLinejoin="round">
          <Rect x={8} y={10.5} width={16} height={11} rx={1.2} fill="rgba(226, 232, 240, 0.25)" />
          <Path d="M8.5 11.2 L16 17 L23.5 11.2" />
        </G>
      )}

      {type === "reward" && (
        <G stroke="#FFFFFF" strokeWidth={1.4} strokeLinejoin="round">
          {/* Isometric reward cube */}
          <Polygon
            points="16,7.5 23,11.5 23,20.5 16,24.5 9,20.5 9,11.5"
            fill="rgba(255,255,255,0.2)"
          />
          <Path d="M9 11.5 L16 15.5 L23 11.5" />
          <Line x1={16} y1={15.5} x2={16} y2={24.5} />
        </G>
      )}

      {type === "skills" && (
        <G stroke="#FFFFFF" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
          {/* Upright sword glyph */}
          <Path d="M16 7 L18 11 L17.3 19.5 L14.7 19.5 L14 11 Z" fill="#FFFFFF" stroke="none" />
          <Line x1={11.5} y1={19.5} x2={20.5} y2={19.5} />
          <Line x1={16} y1={19.5} x2={16} y2={24} />
        </G>
      )}

      {type === "inventory" && (
        <G stroke="#FFFFFF" strokeWidth={1.5} strokeLinejoin="round">
          <Polygon
            points="16,8 22.5,11.8 22.5,20.2 16,24 9.5,20.2 9.5,11.8"
            fill="rgba(255,255,255,0.16)"
          />
          <Circle cx={16} cy={16} r={3.5} fill="#FFFFFF" stroke="none" />
        </G>
      )}
    </Svg>
  );
}
