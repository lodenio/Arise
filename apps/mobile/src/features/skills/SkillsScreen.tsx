import {
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  type Skill,
} from "@arise/shared";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import { SystemButton, SystemPanel, SystemText } from "@/components/system";
import { AriseApiError, ariseApi } from "@/services/api/client";
import { formatManaCost, formatSkillLevel, groupSkillsByType } from "./skillsUtils";

function SkillIconBadge({
  name,
  type,
  unknown = false,
}: {
  name: string;
  type: Skill["type"];
  unknown?: boolean;
}) {
  if (unknown) {
    return (
      <View
        className="w-8 h-8 items-center justify-center"
        style={{ backgroundColor: "rgba(148, 163, 184, 0.25)", borderRadius: 2 }}
      >
        <Text
          style={{
            color: "rgba(226, 232, 240, 0.45)",
            fontFamily: SYSTEM_FONTS.displayBold,
            fontSize: 20,
          }}
        >
          ?
        </Text>
      </View>
    );
  }

  return (
    <View
      className="w-8 h-8 items-center justify-center"
      style={{ backgroundColor: "#F8FAFC", borderRadius: 2 }}
    >
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
        {type === "PASSIVE" || name.toUpperCase().includes("MUSCULARITY") ? (
          <G fill="#0C296B" stroke="#0C296B" strokeWidth={1.3} strokeLinecap="round">
            <Circle cx={12} cy={6.5} r={2.3} stroke="none" />
            <Path d="M7.5 19 L8.5 11.5 C8.8 10, 15.2 10, 15.5 11.5 L16.5 19 Z" stroke="none" />
            <Line x1={5} y1={9} x2={3} y2={7.5} />
            <Line x1={19} y1={9} x2={21} y2={7.5} />
            <Line x1={4.5} y1={13} x2={2.5} y2={13} />
            <Line x1={19.5} y1={13} x2={21.5} y2={13} />
          </G>
        ) : (
          <G stroke="#0C296B" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <Circle cx={14} cy={6} r={2} fill="#0C296B" stroke="none" />
            <Path d="M6 12 L11 11 L14 14 L18 13" />
            <Path d="M11 11 L9 18 L6 19" />
            <Path d="M13 14 L16 19" />
          </G>
        )}
      </Svg>
    </View>
  );
}

function SkillRow({
  skill,
  expanded,
  onToggle,
}: {
  skill: Skill;
  expanded: boolean;
  onToggle: () => void;
}) {
  const theme = SYSTEM_PANEL_THEMES.BLUE;

  return (
    <View className="gap-1">
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded }}>
        <LinearGradient
          colors={["rgba(14, 116, 184, 0.55)", "rgba(30, 95, 165, 0.35)"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          className="flex-row items-center justify-between px-2.5 py-2"
          style={{
            borderWidth: 1,
            borderColor: expanded ? SYSTEM_SEMANTIC_COLORS.iceCyan : "rgba(103, 232, 249, 0.55)",
            borderRadius: 2,
          }}
        >
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <SkillIconBadge name={skill.name} type={skill.type} />
            <Text
              className="uppercase flex-1"
              style={[SYSTEM_TYPOGRAPHY.sectionHeading, { color: "#FFFFFF" }]}
            >
              {skill.name}
            </Text>
          </View>
          <Text style={[SYSTEM_TYPOGRAPHY.statValue, { color: "#F8FAFC" }]}>
            {formatSkillLevel(skill)}
          </Text>
        </LinearGradient>
      </Pressable>

      {expanded && (
        <View
          className="p-3 gap-1.5"
          style={{
            backgroundColor: theme.insetSurface,
            borderWidth: 1,
            borderColor: "rgba(103, 232, 249, 0.35)",
            borderRadius: 2,
          }}
        >
          <SystemText text={`[[cyan:${formatManaCost(skill.manaCost)}]]`} preset="statBonus" />
          {skill.description.map((line, index) => (
            <SystemText
              key={`desc-${index}`}
              text={`- ${line}`}
              preset="statBonus"
              uppercase={false}
            />
          ))}
          {skill.effects.map((effect, index) => (
            <SystemText
              key={`eff-${index}`}
              text={`- [[gold:EFFECT]]: ${effect}`}
              preset="statBonus"
              uppercase={false}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function UnknownPassivePlaceholder() {
  return (
    <View
      className="flex-row items-center justify-between px-2.5 py-2"
      style={{
        backgroundColor: "rgba(15, 35, 84, 0.45)",
        borderWidth: 1,
        borderColor: "rgba(103, 232, 249, 0.2)",
        borderRadius: 2,
        opacity: 0.55,
      }}
    >
      <View className="flex-row items-center gap-3">
        <SkillIconBadge name="UNKNOWN" type="PASSIVE" unknown />
        <Text style={[SYSTEM_TYPOGRAPHY.sectionHeading, { color: "#94A3B8" }]}>(UNKNOWN)</Text>
      </View>
      <Text style={[SYSTEM_TYPOGRAPHY.statValue, { color: "#94A3B8" }]}>MAX</Text>
    </View>
  );
}

/**
 * Solo Leveling `SKILLS` panel (`201613.png`, `203113.png`, `203343.png`)
 * grouping `[PASSIVE]` and `[ACTIVE]` skills with expandable detail drawers.
 */
export function SkillsScreen() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await ariseApi.getSkills();
      setSkills(res.skills);
      if (res.skills[0]) {
        setExpandedSkillId(res.skills[0].id);
      }
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Failed to load skills.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <ActivityIndicator size="large" color={SYSTEM_PANEL_THEMES.BLUE.borderColor} />
        <View className="mt-3">
          <SystemText text="[LOADING SKILLS...]" preset="bodyDirective" align="center" />
        </View>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <View className="w-full max-w-[440px]">
          <SystemPanel title="SKILLS" badge="skills">
            <View className="items-center gap-4 py-3">
              <SystemText
                text={`[[red:WARNING!]] - ${errorMsg}`}
                preset="bodyDirective"
                align="center"
              />
              <SystemButton label="RETRY" tone="primary" onPress={() => void loadSkills()} />
            </View>
          </SystemPanel>
        </View>
      </View>
    );
  }

  const { passive, active } = groupSkillsByType(skills);

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingVertical: 16,
      }}
    >
      <View className="w-full max-w-[460px] self-center">
        <SystemPanel title="SKILLS" badge="skills">
          <View className="gap-5">
            {/* Passive section */}
            <View className="flex-row gap-2.5">
              <View className="flex-1 gap-2">
                <SystemText text="[PASSIVE]" preset="sectionHeading" />
                <UnknownPassivePlaceholder />
                {passive.map((skill) => (
                  <SkillRow
                    key={skill.id}
                    skill={skill}
                    expanded={expandedSkillId === skill.id}
                    onToggle={() =>
                      setExpandedSkillId((prev) => (prev === skill.id ? null : skill.id))
                    }
                  />
                ))}
              </View>
              {/* Right-side System scrollbar indicator */}
              <View className="w-1 items-center pt-7">
                <View className="w-1 h-8 rounded-full bg-white" />
                <View
                  className="w-[2px] flex-1 rounded-full"
                  style={{ backgroundColor: "rgba(3, 10, 30, 0.7)" }}
                />
              </View>
            </View>

            {/* Active section */}
            <View className="flex-row gap-2.5">
              <View className="flex-1 gap-2">
                <SystemText text="[ACTIVE]" preset="sectionHeading" />
                {active.length === 0 ? (
                  <SystemText
                    text="[[dim:NO ACTIVE SKILLS UNLOCKED YET. COMPLETE QUESTS TO EARN RUNE STONES.]]"
                    preset="statBonus"
                  />
                ) : (
                  active.map((skill) => (
                    <SkillRow
                      key={skill.id}
                      skill={skill}
                      expanded={expandedSkillId === skill.id}
                      onToggle={() =>
                        setExpandedSkillId((prev) => (prev === skill.id ? null : skill.id))
                      }
                    />
                  ))
                )}
              </View>
              <View className="w-1 items-center pt-7">
                <View className="w-1 h-6 rounded-full bg-white" />
                <View
                  className="w-[2px] flex-1 rounded-full"
                  style={{ backgroundColor: "rgba(3, 10, 30, 0.7)" }}
                />
              </View>
            </View>
          </View>
        </SystemPanel>
      </View>
    </ScrollView>
  );
}
