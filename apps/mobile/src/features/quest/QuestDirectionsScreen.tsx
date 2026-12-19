import {
  SYSTEM_PANEL_THEMES,
  getTimerUrgency,
  type PlayerProfile,
  type Quest,
  type QuestRewardOption,
  type RewardDecision,
} from "@arise/shared";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { SystemAlertModal, SystemButton, SystemPanel, SystemText } from "@/components/system";
import { AriseApiError, ariseApi } from "@/services/api/client";
import { QuestExerciseRow } from "./QuestExerciseRow";
import { QuestRewardsModal } from "./QuestRewardsModal";
import { SystemAlarmClock } from "./SystemAlarmClock";
import {
  buildLevelUpAlertLines,
  formatCountdown,
  toggleRewardSelection,
} from "./questDisplayUtils";

export interface QuestDirectionsScreenProps {
  onPlayerUpdated: (player: PlayerProfile) => void;
}

/**
 * Main Daily Quest screen (`QUEST DIRECTIONS`) wired to the hypertrophy progression API,
 * live 3-state Alarm Clock countdown, Quest Rewards selector, and Level-Up modals.
 */
export function QuestDirectionsScreen({ onPlayerUpdated }: QuestDirectionsScreenProps) {
  const [quest, setQuest] = useState<Quest | null>(null);
  const [rewardOptions, setRewardOptions] = useState<QuestRewardOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loggingExerciseId, setLoggingExerciseId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [selectedRewardIds, setSelectedRewardIds] = useState<string[]>([]);
  const [claimingRewards, setClaimingRewards] = useState(false);

  const [levelUpLines, setLevelUpLines] = useState<string[]>([]);
  const [showPenaltyAlert, setShowPenaltyAlert] = useState(false);

  const loadQuest = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const state = await ariseApi.openDailyQuest();
      setQuest(state.quest);
      setRewardOptions(state.rewardOptions);
      if (state.penaltyTriggered) {
        setShowPenaltyAlert(true);
      }
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Failed to load Daily Quest.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuest();
  }, [loadQuest]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogDelta = async (exerciseId: string, delta: number) => {
    setErrorMsg(null);
    setLoggingExerciseId(exerciseId);
    try {
      const result = await ariseApi.logDailyExercise({ exerciseId, delta });
      setQuest(result.quest);
      onPlayerUpdated(result.player);

      if (result.levelsGained > 0) {
        setLevelUpLines(buildLevelUpAlertLines(result.levelsGained));
      }
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Failed to log progress.");
    } finally {
      setLoggingExerciseId(null);
    }
  };

  const handleClaimDecision = async (decision: RewardDecision) => {
    if (!quest) {
      return;
    }

    setClaimingRewards(true);
    setErrorMsg(null);
    try {
      const rewardIds =
        decision === "ACCEPT" ? selectedRewardIds : [rewardOptions[0]?.id ?? "reward-recovery"];
      const res = await ariseApi.claimDailyQuestRewards({
        questId: quest.id,
        rewardIds,
        decision,
      });
      setQuest(res.quest);
      onPlayerUpdated(res.player);
      setRewardsOpen(false);
      setSelectedRewardIds([]);

      if (res.levelsGained > 0) {
        setLevelUpLines(buildLevelUpAlertLines(res.levelsGained));
      }
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Failed to claim rewards.");
    } finally {
      setClaimingRewards(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <ActivityIndicator size="large" color={SYSTEM_PANEL_THEMES.BLUE.borderColor} />
        <View className="mt-3">
          <SystemText text="[SYNCHRONIZING DAILY QUEST...]" preset="bodyDirective" align="center" />
        </View>
      </View>
    );
  }

  if (!quest) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <View className="w-full max-w-[440px]">
          <SystemPanel title="ALARM" badge="alert">
            <View className="items-center gap-4 py-3">
              <SystemText
                text={`[[red:WARNING!]] - ${errorMsg ?? "UNABLE TO LOAD QUEST."}`}
                preset="bodyDirective"
                align="center"
              />
              <SystemButton label="RETRY" tone="primary" onPress={() => void loadQuest()} />
            </View>
          </SystemPanel>
        </View>
      </View>
    );
  }

  const deadlineMs = new Date(quest.deadlineAt).getTime();
  const timerUrgency = getTimerUrgency(nowMs, deadlineMs);
  const countdownText = formatCountdown(nowMs, deadlineMs);
  const canClaimRewards = quest.status === "COMPLETED" && !quest.rewardClaimed;

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingVertical: 16,
      }}
    >
      <View className="w-full max-w-[460px] self-center">
        <SystemPanel title="QUEST DIRECTIONS" badge="alert">
          <View className="gap-3">
            <SystemText
              text={`${quest.title} - ${quest.subtitle}`}
              preset="bodyDirective"
              align="center"
            />

            <SystemText text="[[green:GOAL]]" preset="sectionHeading" align="center" />

            <View>
              {quest.exercises.map((exercise) => (
                <QuestExerciseRow
                  key={exercise.id}
                  exercise={exercise}
                  logging={loggingExerciseId === exercise.id}
                  disabled={loggingExerciseId !== null || quest.status === "FAILED"}
                  onLogDelta={(id, delta) => void handleLogDelta(id, delta)}
                />
              ))}
            </View>

            {errorMsg && (
              <SystemText
                text={`[[red:WARNING!]] - ${errorMsg}`}
                preset="statBonus"
                align="center"
              />
            )}

            {canClaimRewards && (
              <View className="items-center pt-2">
                <SystemButton
                  label="CLAIM QUEST REWARDS"
                  tone="primary"
                  onPress={() => {
                    if (selectedRewardIds.length === 0 && rewardOptions[0]) {
                      setSelectedRewardIds([rewardOptions[0].id]);
                    }
                    setRewardsOpen(true);
                  }}
                />
              </View>
            )}

            {quest.rewardClaimed && (
              <SystemText
                text="[DAILY QUEST REWARDS [[green:CLAIMED]].]"
                preset="statBonus"
                align="center"
              />
            )}

            <View className="mt-2 px-1">
              <SystemText
                text="[[red:WARNING!]] - FAILING TO COMPLETE THIS DAILY QUEST WILL BRING A PUNISHMENT ASSOCIATED WITH THIS QUEST."
                preset="statBonus"
                align="center"
              />
            </View>

            <View className="mt-2 items-center pb-1">
              <SystemAlarmClock urgency={timerUrgency} countdownText={countdownText} />
            </View>
          </View>
        </SystemPanel>
      </View>

      <QuestRewardsModal
        visible={rewardsOpen}
        rewardOptions={rewardOptions}
        selectedRewardIds={selectedRewardIds}
        submitting={claimingRewards}
        onSelectReward={(id) => setSelectedRewardIds((prev) => toggleRewardSelection(prev, id, 1))}
        onAccept={() => void handleClaimDecision("ACCEPT")}
        onRefuse={() => void handleClaimDecision("REFUSE")}
        onClose={() => setRewardsOpen(false)}
      />

      <SystemAlertModal
        visible={levelUpLines.length > 0}
        kind="ALARM"
        lines={levelUpLines}
        acceptLabel="ACCEPT"
        onAccept={() => setLevelUpLines([])}
        onClose={() => setLevelUpLines([])}
      />

      <SystemAlertModal
        visible={showPenaltyAlert}
        kind="ALARM"
        lines={[
          "[ [[red:PENALTY]] QUEST: [[gold:SURVIVE.]] ]",
          "PREVIOUS DAILY QUEST EXPIRED. RECOVER CONSISTENCY TODAY.",
        ]}
        acceptLabel="ACCEPT"
        onAccept={() => setShowPenaltyAlert(false)}
        onClose={() => setShowPenaltyAlert(false)}
      />
    </ScrollView>
  );
}
