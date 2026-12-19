import {
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  type QuestRewardOption,
} from "@arise/shared";
import { Modal, Pressable, Text, View } from "react-native";
import { DiamondDivider, SystemButton, SystemPanel, SystemText } from "@/components/system";
import { formatRewardOptionLabel } from "./questDisplayUtils";

export interface QuestRewardsModalProps {
  visible: boolean;
  rewardOptions: ReadonlyArray<QuestRewardOption>;
  selectedRewardIds: ReadonlyArray<string>;
  onSelectReward: (rewardId: string) => void;
  onAccept: () => void;
  onRefuse: () => void;
  onClose?: () => void;
  submitting?: boolean;
}

/**
 * Solo Leveling `QUEST REWARDS` selector modal (`201551.png` / `203332.png`)
 * with glowing selected reward highlight and `ACCEPT` / `REFUSE` actions.
 */
export function QuestRewardsModal({
  visible,
  rewardOptions,
  selectedRewardIds,
  onSelectReward,
  onAccept,
  onRefuse,
  onClose,
  submitting = false,
}: QuestRewardsModalProps) {
  const theme = SYSTEM_PANEL_THEMES.BLUE;
  const hasSelection = selectedRewardIds.length > 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        className="flex-1 items-center justify-center px-5"
        style={{ backgroundColor: "rgba(2, 6, 18, 0.86)" }}
      >
        <View className="w-full max-w-[420px]">
          <SystemPanel title="QUEST REWARDS" badge="reward" onClose={onClose}>
            <View className="gap-3 py-1">
              <View>
                <SystemText text="CHOOSE YOUR REWARD." preset="sectionHeading" />
                <DiamondDivider showRightDiamond />
              </View>

              <SystemText
                text="(YOU MAY CHOOSE ONE OF THE REWARDS BELOW.)"
                preset="statBonus"
                align="center"
              />

              <View className="gap-2.5 my-1">
                {rewardOptions.map((option) => {
                  const isSelected = selectedRewardIds.includes(option.id);
                  const isDimmed = hasSelection && !isSelected;

                  return (
                    <Pressable
                      key={option.id}
                      disabled={submitting}
                      onPress={() => onSelectReward(option.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      style={{
                        backgroundColor: isSelected
                          ? "rgba(14, 116, 144, 0.45)"
                          : "rgba(15, 42, 82, 0.55)",
                        borderWidth: isSelected ? 1.5 : 1,
                        borderColor: isSelected
                          ? SYSTEM_SEMANTIC_COLORS.iceCyan
                          : "rgba(103, 232, 249, 0.25)",
                        borderRadius: 2,
                        paddingHorizontal: 14,
                        paddingVertical: 12,
                        shadowColor: isSelected ? SYSTEM_SEMANTIC_COLORS.iceCyan : "transparent",
                        shadowOpacity: isSelected ? 0.85 : 0,
                        shadowRadius: isSelected ? 10 : 0,
                        shadowOffset: { width: 0, height: 0 },
                      }}
                    >
                      <View className="flex-row items-center justify-between gap-2">
                        <Text
                          className="flex-1 uppercase"
                          style={[
                            SYSTEM_TYPOGRAPHY.bodyDirective,
                            {
                              color: isDimmed
                                ? SYSTEM_SEMANTIC_COLORS.dimmedText
                                : theme.bodyTextColor,
                            },
                          ]}
                        >
                          {formatRewardOptionLabel(option)}
                        </Text>
                        {option.amount !== undefined && (
                          <Text
                            style={[
                              SYSTEM_TYPOGRAPHY.counterMono,
                              {
                                color: isDimmed
                                  ? SYSTEM_SEMANTIC_COLORS.dimmedText
                                  : SYSTEM_SEMANTIC_COLORS.iceCyan,
                              },
                            ]}
                          >
                            +{option.amount}
                          </Text>
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              <SystemText text="WILL YOU ACCEPT?" preset="sectionHeading" align="center" />

              <View className="mt-1 flex-row items-center justify-center gap-4">
                <SystemButton
                  label="ACCEPT"
                  tone="primary"
                  disabled={!hasSelection}
                  loading={submitting}
                  onPress={onAccept}
                />
                <SystemButton
                  label="REFUSE"
                  tone="secondary"
                  disabled={submitting}
                  onPress={onRefuse}
                />
              </View>
            </View>
          </SystemPanel>
        </View>
      </View>
    </Modal>
  );
}
