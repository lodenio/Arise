import {
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  SYSTEM_TYPOGRAPHY,
  type PanelVariant,
  type PlayerProfile,
  type StatKey,
} from "@arise/shared";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { DiamondDivider, SystemPanel, SystemText } from "@/components/system";
import { AriseApiError, ariseApi } from "@/services/api/client";
import { EquipmentSilhouettePane } from "./EquipmentSilhouettePane";
import { StatSynergyPentagon } from "./StatSynergyPentagon";
import {
  STATUS_ATTRIBUTES_LEFT,
  STATUS_ATTRIBUTES_RIGHT,
  calculateVitalRatio,
  isWideStatusLayout,
  type StatusAttributeMeta,
} from "./statusUtils";

export interface StatusScreenProps {
  player: PlayerProfile;
  onPlayerUpdated: (player: PlayerProfile) => void;
}

function VitalBar({
  label,
  current,
  max,
  fillColor,
}: {
  label: string;
  current: number;
  max: number;
  fillColor: string;
}) {
  const ratio = calculateVitalRatio(current, max);

  return (
    <View className="gap-1">
      <View className="flex-row items-center justify-between">
        <Text style={[SYSTEM_TYPOGRAPHY.bodyDirective, { color: "#FFFFFF" }]}>{label}:</Text>
        <Text style={[SYSTEM_TYPOGRAPHY.counterMono, { color: "#E2E8F0" }]}>
          {current} / {max}
        </Text>
      </View>
      <View
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: "rgba(15, 23, 42, 0.85)" }}
      >
        <View
          className="h-full rounded-full"
          style={{ width: `${Math.round(ratio * 100)}%`, backgroundColor: fillColor }}
        />
      </View>
    </View>
  );
}

function StatRow({
  meta,
  value,
  canAllocate,
  allocating,
  useShortLabels,
  accentColor,
  onAllocate,
}: {
  meta: StatusAttributeMeta;
  value: number;
  canAllocate: boolean;
  allocating: boolean;
  useShortLabels: boolean;
  accentColor: string;
  onAllocate: (stat: StatKey) => void;
}) {
  return (
    <View className="flex-row items-center justify-between py-1">
      <Text
        className="uppercase"
        style={[
          SYSTEM_TYPOGRAPHY.bodyDirective,
          { color: "#F8FAFC", fontSize: useShortLabels ? 15 : 14 },
        ]}
      >
        {useShortLabels ? meta.shortLabel : meta.label}:{" "}
        <Text style={[SYSTEM_TYPOGRAPHY.statValue, { color: "#FFFFFF" }]}>{value}</Text>
      </Text>

      <Pressable
        disabled={!canAllocate || allocating}
        onPress={() => onAllocate(meta.key)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Allocate point to ${meta.label}`}
        style={({ pressed }) => ({
          opacity: canAllocate ? (pressed ? 0.7 : 1) : 0.25,
          borderWidth: 1,
          borderColor: canAllocate ? accentColor : "rgba(148, 163, 184, 0.35)",
          backgroundColor: canAllocate ? "rgba(14, 116, 144, 0.38)" : "transparent",
          borderRadius: 2,
          width: 22,
          height: 22,
          alignItems: "center",
          justifyContent: "center",
        })}
      >
        {allocating ? (
          <ActivityIndicator size="small" color={accentColor} />
        ) : (
          <Text
            style={{
              color: canAllocate ? accentColor : "#94A3B8",
              fontFamily: SYSTEM_FONTS.techBold,
              fontSize: 13,
              lineHeight: 15,
            }}
          >
            ▲
          </Text>
        )}
      </Pressable>
    </View>
  );
}

/**
 * Responsive Solo Leveling Status window (`201601.png`, `201700.png`, & Shadow Monarch purple)
 * with live stat allocation, HP/MP/EXP bars, and desktop equipment silhouette pane.
 */
export function StatusScreen({ player, onPlayerUpdated }: StatusScreenProps) {
  const { width } = useWindowDimensions();
  const isWide = isWideStatusLayout(width);

  const [variant, setVariant] = useState<PanelVariant>("BLUE");
  const [showEquipmentOnMobile, setShowEquipmentOnMobile] = useState(false);
  const [showSynergyMap, setShowSynergyMap] = useState(false);
  const [allocatingStat, setAllocatingStat] = useState<StatKey | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const theme = SYSTEM_PANEL_THEMES[variant];
  const isMonarch = variant === "MONARCH";
  const accentColor = isMonarch
    ? SYSTEM_SEMANTIC_COLORS.monarchMagenta
    : SYSTEM_SEMANTIC_COLORS.iceCyan;

  const handleAllocate = async (stat: StatKey) => {
    setErrorMsg(null);
    setAllocatingStat(stat);
    try {
      const { player: updated } = await ariseApi.allocateStat({ stat, points: 1 });
      onPlayerUpdated(updated);
    } catch (error) {
      setErrorMsg(error instanceof AriseApiError ? error.message : "Unable to allocate point.");
    } finally {
      setAllocatingStat(null);
    }
  };

  const statusDetailsContent = (
    <View className="gap-3">
      {/* Identity block */}
      {isMonarch ? (
        <View className="flex-row items-center justify-between gap-4 py-1">
          <View
            className="items-center pr-3 border-r"
            style={{ borderRightColor: theme.dividerColor }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontFamily: SYSTEM_FONTS.displayBold,
                fontSize: 42,
                lineHeight: 44,
              }}
            >
              {player.level}
            </Text>
            <SystemText text="LEVEL" preset="statBonus" align="center" />
          </View>
          <View className="flex-1 gap-1">
            <SystemText text={`NAME: ${player.name}`} preset="bodyDirective" />
            <SystemText text={`JOB: ${player.job}`} preset="statBonus" />
            <SystemText text={`TITLE: [[green:${player.title}]]`} preset="statBonus" />
            <SystemText text={`FATIGUE: ${player.fatigue}`} preset="statBonus" />
          </View>
        </View>
      ) : (
        <View className="flex-row justify-between gap-4">
          <View className="flex-1 gap-1">
            <SystemText text={`NAME: ${player.name}`} preset="bodyDirective" />
            <SystemText text={`JOB: ${player.job}`} preset="bodyDirective" />
            <SystemText text={`TITLE: ${player.title}`} preset="bodyDirective" />
          </View>
          <View className="items-end gap-1">
            <SystemText text={`LEVEL: ${player.level}`} preset="bodyDirective" />
            <SystemText text={`FATIGUE: ${player.fatigue}`} preset="bodyDirective" />
          </View>
        </View>
      )}

      {/* Vitals & XP bars */}
      <View className="gap-2 pt-1">
        <VitalBar label="HP" current={player.hp} max={player.maxHp} fillColor="#E2E8F0" />
        <VitalBar label="MP" current={player.mp} max={player.maxMp} fillColor={accentColor} />
        <VitalBar
          label="EXP"
          current={player.xp}
          max={player.xpToNextLevel}
          fillColor={SYSTEM_SEMANTIC_COLORS.neonGreen}
        />
      </View>

      <DiamondDivider variant={variant} showLeftDiamond showRightDiamond />

      {/* 5-Stat 2-Column Allocation Grid */}
      <View className="flex-row gap-4">
        <View className="flex-1 gap-1">
          {STATUS_ATTRIBUTES_LEFT.map((meta) => (
            <StatRow
              key={meta.key}
              meta={meta}
              value={player.stats[meta.key]}
              canAllocate={player.remainingPoints > 0}
              allocating={allocatingStat === meta.key}
              useShortLabels={isMonarch}
              accentColor={accentColor}
              onAllocate={(stat) => void handleAllocate(stat)}
            />
          ))}
        </View>
        <View className="flex-1 gap-1">
          {STATUS_ATTRIBUTES_RIGHT.map((meta) => (
            <StatRow
              key={meta.key}
              meta={meta}
              value={player.stats[meta.key]}
              canAllocate={player.remainingPoints > 0}
              allocating={allocatingStat === meta.key}
              useShortLabels={isMonarch}
              accentColor={accentColor}
              onAllocate={(stat) => void handleAllocate(stat)}
            />
          ))}
        </View>
      </View>

      <DiamondDivider variant={variant} showLeftDiamond showRightDiamond />

      {errorMsg && (
        <SystemText text={`[[red:WARNING!]] - ${errorMsg}`} preset="statBonus" align="center" />
      )}

      <View className="flex-row items-center justify-between pt-1">
        <SystemText text={`GOLD: [[gold:${player.gold} G]]`} preset="statBonus" />
        <SystemText
          text={`REMAINING POINTS: [[${player.remainingPoints > 0 ? "green" : "cyan"}:${player.remainingPoints}]]`}
          preset="sectionHeading"
        />
      </View>
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
      }}
    >
      <View className="w-full self-center" style={{ maxWidth: isWide ? 820 : 460 }}>
        {/* Theme & Equipment view controls */}
        <View className="mb-3 flex-row items-center justify-between gap-2">
          <View className="flex-row gap-2">
            {(["BLUE", "MONARCH"] as const).map((mode) => {
              const active = variant === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setVariant(mode)}
                  className="px-3 py-1"
                  style={{
                    borderWidth: 1,
                    borderColor: active
                      ? SYSTEM_PANEL_THEMES[mode].borderColor
                      : "rgba(148, 163, 184, 0.35)",
                    backgroundColor: active ? "rgba(15, 23, 42, 0.85)" : "transparent",
                    borderRadius: 2,
                  }}
                >
                  <Text
                    style={{
                      color: active ? SYSTEM_PANEL_THEMES[mode].borderColor : "#94A3B8",
                      fontFamily: SYSTEM_FONTS.techBold,
                      fontSize: 12,
                      letterSpacing: 0.8,
                    }}
                  >
                    {mode === "BLUE" ? "SYSTEM BLUE" : "MONARCH PURPLE"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setShowSynergyMap((prev) => !prev)}
              className="px-3 py-1"
              style={{
                borderWidth: 1,
                borderColor: showSynergyMap ? SYSTEM_SEMANTIC_COLORS.amberGold : accentColor,
                borderRadius: 2,
              }}
            >
              <Text
                style={{
                  color: showSynergyMap ? SYSTEM_SEMANTIC_COLORS.amberGold : accentColor,
                  fontFamily: SYSTEM_FONTS.techBold,
                  fontSize: 12,
                }}
              >
                {showSynergyMap ? "HIDE SYNERGY" : "SYNERGY"}
              </Text>
            </Pressable>

            {!isWide && (
              <Pressable
                onPress={() => setShowEquipmentOnMobile((prev) => !prev)}
                className="px-3 py-1"
                style={{
                  borderWidth: 1,
                  borderColor: accentColor,
                  borderRadius: 2,
                }}
              >
                <Text
                  style={{
                    color: accentColor,
                    fontFamily: SYSTEM_FONTS.techBold,
                    fontSize: 12,
                  }}
                >
                  {showEquipmentOnMobile ? "HIDE GEAR" : "SHOW GEAR"}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <SystemPanel
          variant={variant}
          title="STATUS"
          insetBody={isMonarch}
          showOrnaments={!isMonarch}
        >
          {isWide ? (
            <View className="flex-row items-center gap-5">
              <View className="w-[240px] items-center justify-center">
                <EquipmentSilhouettePane playerName={player.name} variant={variant} />
              </View>
              <View
                className="flex-1 p-4"
                style={{
                  backgroundColor: theme.insetSurface,
                  borderWidth: 1,
                  borderColor: theme.headerHairlineColor,
                  borderRadius: 2,
                }}
              >
                {statusDetailsContent}
              </View>
            </View>
          ) : (
            <View className="gap-4">
              {showEquipmentOnMobile && (
                <EquipmentSilhouettePane playerName={player.name} variant={variant} />
              )}
              {statusDetailsContent}
            </View>
          )}
        </SystemPanel>

        {showSynergyMap && (
          <View className="mt-4">
            <StatSynergyPentagon variant={variant} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}
