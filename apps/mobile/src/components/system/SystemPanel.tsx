import { SYSTEM_FONTS, SYSTEM_LAYOUT, SYSTEM_TYPOGRAPHY } from "@arise/shared";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { CornerFlourish } from "./CornerFlourish";
import { HeaderBadge } from "./HeaderBadge";
import { TopCrest } from "./TopCrest";
import { resolvePanelSpec, type SystemPanelConfig } from "./panelUtils";

export interface SystemPanelProps extends SystemPanelConfig {
  children: ReactNode;
  onMinimize?: () => void;
  onClose?: () => void;
  style?: StyleProp<ViewStyle>;
}

function MonarchEnergyRail({
  primaryColor,
  coreColor,
  position,
}: {
  primaryColor: string;
  coreColor: string;
  position: "top" | "bottom";
}) {
  return (
    <View
      pointerEvents="none"
      className={position === "top" ? "mb-1.5 px-2" : "mt-1.5 px-2"}
      style={{
        shadowColor: primaryColor,
        shadowOpacity: 0.95,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 0 },
        elevation: 8,
      }}
    >
      <View
        className="h-[5px] w-full rounded-full justify-center"
        style={{ backgroundColor: primaryColor }}
      >
        <View className="h-[1.5px] w-full rounded-full" style={{ backgroundColor: coreColor }} />
      </View>
    </View>
  );
}

/**
 * Core Solo Leveling System window shell supporting BLUE, EMERALD, and MONARCH themes,
 * four-corner filigree ornaments, top crest, glowing header band, and optional dark inset body.
 */
export function SystemPanel({
  variant = "BLUE",
  title,
  badge,
  crestStyle,
  showCrest,
  showOrnaments,
  insetBody,
  showMonarchRails,
  onMinimize,
  onClose,
  style,
  children,
}: SystemPanelProps) {
  const spec = resolvePanelSpec({
    variant,
    title,
    badge,
    crestStyle,
    showCrest,
    showOrnaments,
    insetBody,
    showMonarchRails,
  });

  const { theme } = spec;

  return (
    <View className="w-full" style={style}>
      {spec.showMonarchRails && (
        <MonarchEnergyRail
          primaryColor={spec.monarchRailPrimary}
          coreColor={spec.monarchRailCore}
          position="top"
        />
      )}

      <View
        className="relative w-full"
        style={{
          borderRadius: SYSTEM_LAYOUT.panelRadius,
          borderWidth: SYSTEM_LAYOUT.panelBorderWidth,
          borderColor: theme.borderColor,
          shadowColor: theme.outerGlowColor,
          shadowOpacity: 0.9,
          shadowRadius: SYSTEM_LAYOUT.glowShadowRadius,
          shadowOffset: { width: 0, height: 0 },
          elevation: 10,
        }}
      >
        <LinearGradient
          colors={[theme.gradientColors[0], theme.gradientColors[1], theme.gradientColors[2]]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          className="w-full overflow-hidden"
          style={{ borderRadius: SYSTEM_LAYOUT.panelRadius - 1 }}
        >
          {/* Symmetrical four-corner Celtic-knot flourishes */}
          {spec.showOrnaments && (
            <>
              <View className="absolute top-1 left-1 z-10" pointerEvents="none">
                <CornerFlourish position="topLeft" variant={variant} />
              </View>
              <View className="absolute top-1 right-1 z-10" pointerEvents="none">
                <CornerFlourish position="topRight" variant={variant} />
              </View>
              <View className="absolute bottom-1 left-1 z-10" pointerEvents="none">
                <CornerFlourish position="bottomLeft" variant={variant} />
              </View>
              <View className="absolute bottom-1 right-1 z-10" pointerEvents="none">
                <CornerFlourish position="bottomRight" variant={variant} />
              </View>
            </>
          )}

          {/* Top-center filigree crest */}
          {spec.showCrest && (
            <View className="items-center pt-1.5" pointerEvents="none">
              <TopCrest variant={variant} crestStyle={spec.crestStyle} />
            </View>
          )}

          {/* Top-right window controls (minimize & close) */}
          {(onMinimize || onClose) && (
            <View className="absolute top-2.5 right-3.5 z-20 flex-row items-center gap-3">
              {onMinimize && (
                <Pressable
                  onPress={onMinimize}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Minimize panel"
                >
                  <Text
                    style={{
                      color: theme.bodyTextColor,
                      fontFamily: SYSTEM_FONTS.techBold,
                      fontSize: 16,
                    }}
                  >
                    —
                  </Text>
                </Pressable>
              )}
              {onClose && (
                <Pressable
                  onPress={onClose}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Close panel"
                >
                  <Text
                    style={{
                      color: theme.bodyTextColor,
                      fontFamily: SYSTEM_FONTS.techBold,
                      fontSize: 16,
                    }}
                  >
                    ✕
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {/* Horizontal glowing header band bounded by crisp cyan/emerald/ice hairlines */}
          {spec.hasHeader && (
            <View className="mt-1">
              <View
                className="h-[1px] w-full"
                style={{ backgroundColor: theme.headerHairlineColor }}
              />
              <LinearGradient
                colors={[
                  theme.headerBandGradient[0],
                  theme.headerBandGradient[1],
                  theme.headerBandGradient[2],
                ]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                className="flex-row items-center justify-center gap-2.5 px-10 py-2"
              >
                {badge && <HeaderBadge type={badge} variant={variant} size={26} />}
                <Text
                  className="uppercase text-center"
                  style={[
                    SYSTEM_TYPOGRAPHY.panelTitle,
                    {
                      color: theme.titleColor,
                      textShadowColor: theme.outerGlowColor,
                      textShadowOffset: { width: 0, height: 0 },
                      textShadowRadius: 8,
                    },
                  ]}
                >
                  {title}
                </Text>
              </LinearGradient>
              <View
                className="h-[1px] w-full"
                style={{ backgroundColor: theme.headerHairlineColor }}
              />
            </View>
          )}

          {/* Main panel content (optionally wrapped in dark holographic inset box) */}
          <View className="px-5 py-4">
            {spec.insetBody ? (
              <View
                className="p-4"
                style={{
                  backgroundColor: theme.insetSurface,
                  borderWidth: 1,
                  borderColor: theme.headerHairlineColor,
                  borderRadius: 2,
                }}
              >
                {children}
              </View>
            ) : (
              children
            )}
          </View>
        </LinearGradient>
      </View>

      {spec.showMonarchRails && (
        <MonarchEnergyRail
          primaryColor={spec.monarchRailPrimary}
          coreColor={spec.monarchRailCore}
          position="bottom"
        />
      )}
    </View>
  );
}
