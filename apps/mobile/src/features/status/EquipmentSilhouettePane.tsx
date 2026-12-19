import { SYSTEM_FONTS, SYSTEM_PANEL_THEMES, type PanelVariant } from "@arise/shared";
import { Text, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";
import { SystemText } from "@/components/system";
import { LEFT_EQUIPMENT_SLOTS, RIGHT_EQUIPMENT_SLOTS } from "./statusUtils";

export interface EquipmentSilhouettePaneProps {
  playerName: string;
  variant?: PanelVariant;
}

function EquipmentSlotBox({ label, borderColor }: { label: string; borderColor: string }) {
  return (
    <View
      className="w-12 h-12 items-center justify-center"
      style={{
        backgroundColor: "rgba(3, 9, 28, 0.9)",
        borderWidth: 1,
        borderColor,
        borderRadius: 2,
      }}
    >
      <Text
        style={{
          color: "rgba(148, 163, 184, 0.55)",
          fontFamily: SYSTEM_FONTS.techSemiBold,
          fontSize: 10,
          letterSpacing: 0.5,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function HunterSilhouette({ glowColor }: { glowColor: string }) {
  return (
    <View
      style={{
        shadowColor: glowColor,
        shadowOpacity: 0.85,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 0 },
      }}
    >
      <Svg width={92} height={196} viewBox="0 0 92 196" fill="none">
        <G fill="rgba(186, 230, 253, 0.22)" stroke={glowColor} strokeWidth={1.4}>
          {/* Head */}
          <Circle cx={46} cy={22} r={12} />
          {/* Torso & hoodie shoulders */}
          <Path d="M26 42 C32 36, 60 36, 66 42 L72 94 L60 98 L58 112 L34 112 L32 98 L20 94 Z" />
          {/* Arms */}
          <Path d="M26 44 L14 96 L22 98 L30 58 Z" />
          <Path d="M66 44 L78 96 L70 98 L62 58 Z" />
          {/* Legs */}
          <Path d="M34 112 L28 186 L40 186 L45 130 L47 130 L52 186 L64 186 L58 112 Z" />
        </G>
      </Svg>
    </View>
  );
}

/**
 * Expanded Status left pane (`201700.png`) showing the player silhouette
 * flanked by two columns of 4 equipment slots.
 */
export function EquipmentSilhouettePane({
  playerName,
  variant = "BLUE",
}: EquipmentSilhouettePaneProps) {
  const theme = SYSTEM_PANEL_THEMES[variant];

  return (
    <View className="items-center justify-center py-2">
      <SystemText text={`[[green:${playerName}]]`} preset="sectionHeading" align="center" />

      <View className="mt-3 flex-row items-center justify-center gap-3">
        <View className="gap-2.5">
          {LEFT_EQUIPMENT_SLOTS.map((item) => (
            <EquipmentSlotBox
              key={item.slot}
              label={item.label}
              borderColor={theme.headerHairlineColor}
            />
          ))}
        </View>

        <HunterSilhouette glowColor={theme.borderColor} />

        <View className="gap-2.5">
          {RIGHT_EQUIPMENT_SLOTS.map((item) => (
            <EquipmentSlotBox
              key={item.slot}
              label={item.label}
              borderColor={theme.headerHairlineColor}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
