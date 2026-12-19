import {
  ITEM_CLASS_COLORS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  type InventoryItem,
} from "@arise/shared";
import { Modal, Text, View } from "react-native";
import Svg, { Circle, G, Path, Polygon } from "react-native-svg";
import { SystemButton, SystemPanel, SystemText } from "@/components/system";
import { getInspectionCardVariant, resolveDefaultEquipSlot } from "./inventoryUtils";

export interface ItemInspectionModalProps {
  item: InventoryItem | null;
  visible: boolean;
  onClose: () => void;
  onToggleEquip?: (item: InventoryItem) => void;
  equipping?: boolean;
}

export function ItemGlyph({ type, color }: { type: InventoryItem["type"]; color: string }) {
  return (
    <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
      {type === "DAGGER" && (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M27 6 L19 20 L15 16 Z" fill="rgba(255,255,255,0.22)" />
          <Path d="M13 18 L18 23" />
          <Path d="M15 20 L9 27" />
        </G>
      )}
      {type === "ARMOR" && (
        <Path
          d="M18 6 C12 6, 9 11, 9 17 L9 28 L15 25 L18 19 L21 25 L27 28 L27 17 C27 11, 24 6, 18 6 Z"
          stroke={color}
          strokeWidth={2}
          fill="rgba(255,255,255,0.18)"
        />
      )}
      {type === "RUNE_STONE" && (
        <G stroke={color} strokeWidth={1.9} strokeLinejoin="round">
          <Polygon points="18,5 27,16 18,31 9,16" fill="rgba(168,85,247,0.28)" />
          <Path d="M18 11 L14 17 L22 17 L18 24" stroke="#BAE6FD" strokeLinecap="round" />
        </G>
      )}
      {type === "KEY" && (
        <G stroke={color} strokeWidth={2} strokeLinecap="round">
          <Circle cx={13} cy={13} r={5} />
          <Path d="M17 17 L28 28 M24 24 L27 21" />
        </G>
      )}
      {(type === "POTION" || type === "CONSUMABLE" || type === "MATERIAL") && (
        <G stroke={color} strokeWidth={2} strokeLinejoin="round">
          <Path
            d="M14 8 L22 8 L20 13 L26 20 C27 24, 24 28, 18 28 C12 28, 9 24, 10 20 L16 13 Z"
            fill="rgba(255,255,255,0.16)"
          />
        </G>
      )}
    </Svg>
  );
}

/**
 * Blue & Emerald Item Inspection Card (`201910.png`, `202233.png`, `205227.png`, `205404.png`).
 */
export function ItemInspectionModal({
  item,
  visible,
  onClose,
  onToggleEquip,
  equipping = false,
}: ItemInspectionModalProps) {
  if (!item) {
    return null;
  }

  const cardVariant = getInspectionCardVariant(item);
  const theme = SYSTEM_PANEL_THEMES[cardVariant];
  const rankColor =
    item.type === "RUNE_STONE"
      ? SYSTEM_SEMANTIC_COLORS.monarchViolet
      : ITEM_CLASS_COLORS[item.itemClass];
  const defaultSlot = resolveDefaultEquipSlot(item);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        className="flex-1 items-center justify-center px-5"
        style={{ backgroundColor: "rgba(2, 6, 18, 0.86)" }}
      >
        <View className="w-full max-w-[420px]">
          <SystemPanel variant={cardVariant} showCrest={false} onClose={onClose}>
            <View className="gap-3.5 py-1">
              {/* Top icon + item identity */}
              <View className="flex-row items-center gap-4">
                <View
                  className="w-20 h-20 items-center justify-center"
                  style={{
                    backgroundColor: theme.insetSurface,
                    borderWidth: 1.5,
                    borderColor: rankColor,
                    borderRadius: 3,
                  }}
                >
                  <ItemGlyph type={item.type} color={rankColor} />
                </View>

                <View className="flex-1 gap-0.5">
                  <Text
                    className="uppercase"
                    style={[SYSTEM_TYPOGRAPHY.sectionHeading, { color: rankColor }]}
                  >
                    [{item.type === "RUNE_STONE" ? "RUNE STONE" : "ITEM"}: {item.name}]
                  </Text>
                  <Text
                    className="uppercase"
                    style={[SYSTEM_TYPOGRAPHY.bodyDirective, { color: "#FFFFFF" }]}
                  >
                    ITEM CLASS: <Text style={{ color: rankColor }}>{item.itemClass}</Text>
                  </Text>
                  <SystemText text={`TYPE: ${item.type}`} preset="bodyDirective" />
                  {item.attackBonus !== undefined && (
                    <SystemText
                      text={`ATTACK: [[gold:+${item.attackBonus}]]`}
                      preset="bodyDirective"
                    />
                  )}
                  {item.damageReductionPercent !== undefined && (
                    <SystemText
                      text={`PHYSICAL REDUCTION: [[green:+${item.damageReductionPercent}%]]`}
                      preset="statBonus"
                    />
                  )}
                </View>
              </View>

              <SystemText text={item.description} preset="bodyDirective" />

              {item.effects.length > 0 && (
                <View className="gap-1">
                  {item.effects.map((effect, index) => (
                    <SystemText
                      key={`${effect.name}-${index}`}
                      text={
                        effect.isDebuff
                          ? `- DEBUFF [[red:'${effect.name}']]: [[red:${effect.description}]]`
                          : `- EFFECT [[gold:'${effect.name}']]: ${effect.description}`
                      }
                      preset="statBonus"
                    />
                  ))}
                </View>
              )}

              <View className="mt-2 flex-row items-center justify-center gap-4">
                {defaultSlot && onToggleEquip && (
                  <SystemButton
                    label={item.equippedSlot ? "UNEQUIP" : "EQUIP"}
                    tone={item.equippedSlot ? "secondary" : "primary"}
                    loading={equipping}
                    onPress={() => onToggleEquip(item)}
                  />
                )}
                <SystemButton
                  label="CLOSE"
                  tone="secondary"
                  disabled={equipping}
                  onPress={onClose}
                />
              </View>
            </View>
          </SystemPanel>
        </View>
      </View>
    </Modal>
  );
}
