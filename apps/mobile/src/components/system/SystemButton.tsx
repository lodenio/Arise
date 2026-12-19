import { SYSTEM_TYPOGRAPHY } from "@arise/shared";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SYSTEM_BUTTON_THEMES, type SystemButtonTone } from "./semanticText";

export interface SystemButtonProps {
  label: string;
  onPress: () => void;
  tone?: SystemButtonTone;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

function CyberCornerBracket({
  color,
  position,
}: {
  color: string;
  position: "tl" | "tr" | "bl" | "br";
}) {
  const isTop = position === "tl" || position === "tr";
  const isLeft = position === "tl" || position === "bl";

  return (
    <View
      pointerEvents="none"
      className="absolute w-3 h-2.5 z-10"
      style={{
        top: isTop ? -3 : undefined,
        bottom: !isTop ? -3 : undefined,
        left: isLeft ? -3 : undefined,
        right: !isLeft ? -3 : undefined,
        borderColor: color,
        borderTopWidth: isTop ? 2.2 : 0,
        borderBottomWidth: !isTop ? 2.2 : 0,
        borderLeftWidth: isLeft ? 2.2 : 0,
        borderRightWidth: !isLeft ? 2.2 : 0,
      }}
    />
  );
}

/**
 * Cyber-framed Solo Leveling action button (`ACCEPT`, `REFUSE`, `REJECT`)
 * with glowing L-corner brackets, translucent gradient fill, and pressed feedback.
 */
export function SystemButton({
  label,
  onPress,
  tone = "primary",
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}: SystemButtonProps) {
  const theme = SYSTEM_BUTTON_THEMES[tone];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        {
          opacity: isDisabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.97 : 1 }],
        },
        style,
      ]}
    >
      <View
        className="relative min-w-[122px]"
        style={{
          shadowColor: theme.glowColor,
          shadowOpacity: 0.9,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 0 },
          elevation: 6,
        }}
      >
        <CyberCornerBracket color={theme.bracketColor} position="tl" />
        <CyberCornerBracket color={theme.bracketColor} position="tr" />
        <CyberCornerBracket color={theme.bracketColor} position="bl" />
        <CyberCornerBracket color={theme.bracketColor} position="br" />

        <LinearGradient
          colors={[theme.gradient[0], theme.gradient[1]]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          className="items-center justify-center px-5 py-2.5"
          style={{
            borderWidth: 1,
            borderColor: theme.borderColor,
            borderRadius: 2,
          }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={theme.textColor} />
          ) : (
            <Text
              className="uppercase text-center"
              style={[
                SYSTEM_TYPOGRAPHY.buttonLabel,
                {
                  color: theme.textColor,
                  textShadowColor: theme.glowColor,
                  textShadowOffset: { width: 0, height: 0 },
                  textShadowRadius: 6,
                },
              ]}
            >
              {label}
            </Text>
          )}
        </LinearGradient>
      </View>
    </Pressable>
  );
}
