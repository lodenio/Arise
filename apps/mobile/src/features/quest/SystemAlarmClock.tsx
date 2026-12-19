import { SYSTEM_TYPOGRAPHY, TIMER_URGENCY_COLORS, type TimerUrgency } from "@arise/shared";
import { Text, View } from "react-native";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import { CLOCK_HAND_ANGLES } from "./questDisplayUtils";

export interface SystemAlarmClockProps {
  urgency: TimerUrgency;
  countdownText?: string;
  size?: number;
}

/**
 * Three-state glowing Alarm Clock matching the Quest Directions footer
 * (GREEN on-track -> YELLOW warning -> RED critical).
 */
export function SystemAlarmClock({ urgency, countdownText, size = 62 }: SystemAlarmClockProps) {
  const { ring, glow, label } = TIMER_URGENCY_COLORS[urgency];
  const handAngle = CLOCK_HAND_ANGLES[urgency];

  return (
    <View className="items-center gap-1.5">
      <View
        style={{
          shadowColor: glow,
          shadowOpacity: 0.95,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 0 },
          elevation: 8,
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          {/* Colored outer glow halo */}
          <Circle cx={32} cy={34} r={22} stroke={glow} strokeWidth={5.5} opacity={0.4} />

          {/* Left & right twin alarm bells */}
          <Path d="M12 17 L19 10 L23 14 L16 21 Z" fill={ring} />
          <Path d="M52 17 L45 10 L41 14 L48 21 Z" fill={ring} />

          {/* Clock face ring */}
          <Circle
            cx={32}
            cy={34}
            r={20}
            stroke={ring}
            strokeWidth={3.5}
            fill="rgba(4,12,34,0.65)"
          />

          {/* Cardinal dial ticks */}
          <G stroke={ring} strokeWidth={2} strokeLinecap="round">
            <Line x1={32} y1={18} x2={32} y2={21.5} />
            <Line x1={32} y1={46.5} x2={32} y2={50} />
            <Line x1={16} y1={34} x2={19.5} y2={34} />
            <Line x1={44.5} y1={34} x2={48} y2={34} />
          </G>

          {/* Rotating urgency hand */}
          <G rotation={handAngle} origin="32, 34">
            <Line
              x1={32}
              y1={34}
              x2={32}
              y2={21}
              stroke={ring}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </G>
          <Circle cx={32} cy={34} r={3} fill={ring} />
        </Svg>
      </View>

      {countdownText && (
        <Text
          style={[
            SYSTEM_TYPOGRAPHY.counterMono,
            {
              color: glow,
              textShadowColor: glow,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 6,
            },
          ]}
        >
          [{countdownText}]
        </Text>
      )}
      <Text
        className="uppercase"
        style={[
          SYSTEM_TYPOGRAPHY.statBonus,
          {
            color: glow,
            letterSpacing: 1.2,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}
