import { SYSTEM_LAYOUT, type PanelVariant } from "@arise/shared";
import type { StyleProp, ViewStyle } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { CORNER_TRANSFORMS, getOrnamentPalette, type CornerPosition } from "./ornamentUtils";

export interface CornerFlourishProps {
  position: CornerPosition;
  variant?: PanelVariant;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Symmetrical Solo Leveling Celtic-knot corner flourish mirrored via CORNER_TRANSFORMS.
 */
export function CornerFlourish({
  position,
  variant = "BLUE",
  size = SYSTEM_LAYOUT.cornerOrnamentSize,
  style,
}: CornerFlourishProps) {
  const { stroke, highlight } = getOrnamentPalette(variant);
  const { scaleX, scaleY } = CORNER_TRANSFORMS[position];

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      style={[{ transform: [{ scaleX }, { scaleY }] }, style]}
      pointerEvents="none"
    >
      {/* Subtle outer glow under-stroke */}
      <G opacity={0.35} stroke={highlight} strokeWidth={3} strokeLinecap="round">
        <Path d="M4 50 C4 22, 10 8, 50 4" />
        <Path d="M12 36 C10 18, 18 10, 36 12" />
      </G>

      {/* Primary interlaced corner loops */}
      <G stroke={stroke} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        {/* Outer sweeping corner frame */}
        <Path d="M4 54 C4 22, 8 8, 54 4" />
        <Path d="M4 34 C12 28, 28 12, 34 4" />
        {/* Interlocking Celtic ribbon loops */}
        <Path d="M8 22 C16 6, 30 14, 20 26 C12 34, 6 20, 18 12" />
        <Path d="M22 8 C6 16, 14 30, 26 20 C34 12, 20 6, 12 18" />
        {/* Inner corner diamond leaf */}
        <Path d="M7 7 C15 7, 19 11, 19 19 C11 19, 7 15, 7 7 Z" />
        {/* Edge terminal curls */}
        <Path d="M34 4 C42 4, 46 9, 40 12 C36 14, 34 10, 38 8" />
        <Path d="M4 34 C4 42, 9 46, 12 40 C14 36, 10 34, 8 38" />
      </G>
    </Svg>
  );
}
