import type { PanelVariant } from "@arise/shared";
import { View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import { getOrnamentPalette } from "./ornamentUtils";

export interface DiamondDividerProps {
  variant?: PanelVariant;
  showLeftDiamond?: boolean;
  showRightDiamond?: boolean;
}

function DiamondTip({ color }: { color: string }) {
  return (
    <Svg width={10} height={10} viewBox="0 0 10 10">
      <Polygon points="5,0 10,5 5,10 0,5" fill={color} />
    </Svg>
  );
}

/**
 * Horizontal divider hairline capped with diamond tips (`◆`),
 * matching the Status stats box and Quest Rewards header bar.
 */
export function DiamondDivider({
  variant = "BLUE",
  showLeftDiamond = false,
  showRightDiamond = true,
}: DiamondDividerProps) {
  const { divider } = getOrnamentPalette(variant);

  return (
    <View className="flex-row items-center my-2">
      {showLeftDiamond && <DiamondTip color={divider} />}
      <View className="flex-1 h-[1.2px]" style={{ backgroundColor: divider }} />
      {showRightDiamond && <DiamondTip color={divider} />}
    </View>
  );
}
