import { SYSTEM_TYPOGRAPHY } from "@arise/shared";
import { Text, type StyleProp, type TextStyle } from "react-native";
import { parseSemanticSegments } from "./semanticText";

export type SystemTextPreset = keyof typeof SYSTEM_TYPOGRAPHY;

export interface SystemTextProps {
  text: string;
  preset?: SystemTextPreset;
  color?: string;
  align?: "left" | "center" | "right";
  uppercase?: boolean;
  style?: StyleProp<TextStyle>;
}

/**
 * Renders System directive text with inline semantic color tokens
 * (e.g., `[[green:PLAYER]]`, `[[red:WARNING!]]`, `[[gold:SURVIVE]]`).
 */
export function SystemText({
  text,
  preset = "bodyDirective",
  color = "#FFFFFF",
  align = "left",
  uppercase = true,
  style,
}: SystemTextProps) {
  const segments = parseSemanticSegments(text);
  const typography = SYSTEM_TYPOGRAPHY[preset];

  return (
    <Text
      style={[
        typography,
        {
          color,
          textAlign: align,
          textTransform: uppercase ? "uppercase" : "none",
          textShadowColor: "rgba(0, 0, 0, 0.9)",
          textShadowOffset: { width: 0, height: 1 },
          textShadowRadius: 4,
        },
        style,
      ]}
    >
      {segments.map((segment, index) => (
        <Text
          key={`${index}-${segment.text}`}
          style={segment.color ? { color: segment.color } : undefined}
        >
          {segment.text}
        </Text>
      ))}
    </Text>
  );
}
