import {
  ITEM_CLASS_COLORS,
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  type InventoryItem,
} from "@arise/shared";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import Svg, { Circle, Text as SvgText } from "react-native-svg";
import { SystemButton, SystemPanel, SystemText } from "@/components/system";
import { AriseApiError, ariseApi } from "@/services/api/client";
import { ItemGlyph, ItemInspectionModal } from "./ItemInspectionModal";
import {
  INVENTORY_TABS,
  buildInventoryGrid,
  filterInventoryItems,
  resolveDefaultEquipSlot,
  type InventoryTab,
} from "./inventoryUtils";

function GoldCoinBadge({ gold }: { gold: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <Svg width={24} height={24} viewBox="0 0 24 24">
        <Circle
          cx={12}
          cy={12}
          r={10.5}
          fill="rgba(226, 232, 240, 0.16)"
          stroke="#E2E8F0"
          strokeWidth={1.5}
        />
        <SvgText x={12} y={16.5} textAnchor="middle" fill="#FFFFFF" fontSize={13} fontWeight="bold">
          G
        </SvgText>
      </Svg>
      <Text style={[SYSTEM_TYPOGRAPHY.counterMono, { color: "#FFFFFF", fontSize: 17 }]}>
        {gold}
      </Text>
    </View>
  );
}

/**
 * Solo Leveling `INVENTORY` panel (`201627.png`) featuring English category tabs,
 * an 8-column dark item grid, Gold counter, and tap-to-inspect Item Cards.
 */
export function InventoryScreen() {
  const [gold, setGold] = useState(0);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<InventoryTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inspectedItem, setInspectedItem] = useState<InventoryItem | null>(null);
  const [equipping, setEquipping] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await ariseApi.getInventory();
      setGold(res.gold);
      setItems(res.items);
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const handleToggleEquip = async (item: InventoryItem) => {
    const slot = item.equippedSlot ? null : resolveDefaultEquipSlot(item);
    if (!item.equippedSlot && !slot) {
      return;
    }

    setEquipping(true);
    setErrorMsg(null);
    try {
      const res = await ariseApi.equipInventoryItem({ itemId: item.id, slot });
      setItems(res.items);
      setInspectedItem(res.equippedItem);
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Failed to update equipment.");
    } finally {
      setEquipping(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <ActivityIndicator size="large" color={SYSTEM_PANEL_THEMES.BLUE.borderColor} />
        <View className="mt-3">
          <SystemText text="[OPENING INVENTORY...]" preset="bodyDirective" align="center" />
        </View>
      </View>
    );
  }

  if (errorMsg && items.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <View className="w-full max-w-[440px]">
          <SystemPanel title="INVENTORY" badge="inventory">
            <View className="items-center gap-4 py-3">
              <SystemText
                text={`[[red:WARNING!]] - ${errorMsg}`}
                preset="bodyDirective"
                align="center"
              />
              <SystemButton label="RETRY" tone="primary" onPress={() => void loadInventory()} />
            </View>
          </SystemPanel>
        </View>
      </View>
    );
  }

  const filteredItems = filterInventoryItems(items, activeTab);
  const gridSlots = buildInventoryGrid(filteredItems);
  const theme = SYSTEM_PANEL_THEMES.BLUE;

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingVertical: 16,
      }}
    >
      <View className="w-full max-w-[520px] self-center">
        <SystemPanel title="INVENTORY" badge="inventory">
          <View className="gap-3">
            {/* Category filter tabs */}
            <View className="flex-row flex-wrap gap-1">
              {INVENTORY_TABS.map((tab) => {
                const isActive = tab === activeTab;
                return (
                  <Pressable
                    key={tab}
                    onPress={() => setActiveTab(tab)}
                    className="px-2.5 py-1"
                    style={{
                      backgroundColor: isActive
                        ? SYSTEM_SEMANTIC_COLORS.iceCyan
                        : "rgba(15, 42, 82, 0.55)",
                      borderWidth: 1,
                      borderColor: isActive
                        ? SYSTEM_SEMANTIC_COLORS.iceCyan
                        : "rgba(103, 232, 249, 0.3)",
                      borderRadius: 2,
                    }}
                  >
                    <Text
                      style={{
                        color: isActive ? "#040A1E" : "#E2E8F0",
                        fontFamily: SYSTEM_FONTS.techBold,
                        fontSize: 11,
                        letterSpacing: 0.6,
                      }}
                    >
                      {tab}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 8-column dark inventory slot matrix */}
            <View
              className="flex-row flex-wrap"
              style={{
                backgroundColor: theme.insetSurface,
                borderWidth: 1,
                borderColor: "rgba(56, 189, 248, 0.45)",
              }}
            >
              {gridSlots.map((slotItem, index) => {
                const rankColor = slotItem
                  ? ITEM_CLASS_COLORS[slotItem.itemClass]
                  : "rgba(56, 189, 248, 0.25)";

                return (
                  <Pressable
                    key={slotItem ? slotItem.id : `empty-${index}`}
                    disabled={!slotItem}
                    onPress={() => slotItem && setInspectedItem(slotItem)}
                    style={{
                      width: "12.5%",
                      aspectRatio: 1,
                      borderWidth: 0.75,
                      borderColor: "rgba(56, 189, 248, 0.28)",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: slotItem ? "rgba(14, 74, 110, 0.28)" : "transparent",
                    }}
                  >
                    {slotItem && (
                      <View className="w-full h-full items-center justify-center p-0.5">
                        <ItemGlyph type={slotItem.type} color={rankColor} />
                        {slotItem.equippedSlot && (
                          <Text
                            className="absolute top-0.5 left-1"
                            style={{
                              color: SYSTEM_SEMANTIC_COLORS.neonGreen,
                              fontFamily: SYSTEM_FONTS.techBold,
                              fontSize: 9,
                            }}
                          >
                            E
                          </Text>
                        )}
                        {slotItem.quantity > 1 && (
                          <Text
                            className="absolute bottom-0 right-1"
                            style={{
                              color: "#FFFFFF",
                              fontFamily: SYSTEM_FONTS.mono,
                              fontSize: 9,
                            }}
                          >
                            {slotItem.quantity}
                          </Text>
                        )}
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {filteredItems.length === 0 && (
              <SystemText
                text="[[dim:NO ITEMS IN THIS CATEGORY YET. COMPLETE DUNGEON CHALLENGES TO EARN GEAR.]]"
                preset="statBonus"
                align="center"
              />
            )}

            {errorMsg && (
              <SystemText
                text={`[[red:WARNING!]] - ${errorMsg}`}
                preset="statBonus"
                align="center"
              />
            )}

            {/* Gold counter footer */}
            <View
              className="flex-row items-center justify-end pt-2 border-t"
              style={{ borderTopColor: "rgba(103, 232, 249, 0.35)" }}
            >
              <GoldCoinBadge gold={gold} />
            </View>
          </View>
        </SystemPanel>
      </View>

      <ItemInspectionModal
        item={inspectedItem}
        visible={inspectedItem !== null}
        equipping={equipping}
        onToggleEquip={(item) => void handleToggleEquip(item)}
        onClose={() => setInspectedItem(null)}
      />
    </ScrollView>
  );
}
