import {
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  type QuestExercise,
} from "@arise/shared";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { formatExerciseCounter, getQuickLogSteps } from "./questDisplayUtils";

export interface QuestExerciseRowProps {
  exercise: QuestExercise;
  onLogDelta: (exerciseId: string, delta: number) => void;
  disabled?: boolean;
  logging?: boolean;
}

function GreenCheckmark() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5 L10 17.5 L19.5 6.5"
        stroke={SYSTEM_SEMANTIC_COLORS.neonGreen}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Single Daily Quest checklist row (`[INCOMPLETE] PUSH-UPS [0/40]` -> `-PUSH-UPS [40/40] ✓`)
 * with unit-appropriate quick-log buttons.
 */
export function QuestExerciseRow({
  exercise,
  onLogDelta,
  disabled = false,
  logging = false,
}: QuestExerciseRowProps) {
  const theme = SYSTEM_PANEL_THEMES.BLUE;
  const quickSteps = getQuickLogSteps(exercise.unit);
  const counterText = formatExerciseCounter(exercise);

  return (
    <View className="py-2.5 border-b" style={{ borderBottomColor: "rgba(103, 232, 249, 0.2)" }}>
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1 pr-2">
          <Text
            className="uppercase"
            style={[
              SYSTEM_TYPOGRAPHY.bodyDirective,
              {
                color: exercise.completed ? SYSTEM_SEMANTIC_COLORS.neonGreen : theme.bodyTextColor,
              },
            ]}
          >
            {exercise.completed ? `-${exercise.name}` : `[INCOMPLETE] ${exercise.name}`}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          <Text
            style={[
              SYSTEM_TYPOGRAPHY.counterMono,
              {
                color: theme.bodyTextColor,
              },
            ]}
          >
            {counterText}
          </Text>
          <View className="w-5 items-center">{exercise.completed && <GreenCheckmark />}</View>
        </View>
      </View>

      {/* Quick-log buttons */}
      <View className="mt-2 flex-row items-center justify-end gap-2">
        {logging ? (
          <ActivityIndicator size="small" color={SYSTEM_SEMANTIC_COLORS.iceCyan} />
        ) : (
          quickSteps.map((step) => (
            <Pressable
              key={step.label}
              disabled={disabled}
              onPress={() => onLogDelta(exercise.id, step.delta)}
              accessibilityRole="button"
              accessibilityLabel={`Log ${step.label} ${exercise.name}`}
              style={({ pressed }) => ({
                opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
                backgroundColor: "rgba(14, 74, 110, 0.55)",
                borderWidth: 1,
                borderColor: theme.borderColor,
                borderRadius: 2,
                paddingHorizontal: 10,
                paddingVertical: 4,
              })}
            >
              <Text
                style={{
                  color: SYSTEM_SEMANTIC_COLORS.iceCyan,
                  fontFamily: SYSTEM_FONTS.techBold,
                  fontSize: 13,
                  letterSpacing: 0.6,
                }}
              >
                {step.label}
              </Text>
            </Pressable>
          ))
        )}
      </View>
    </View>
  );
}
