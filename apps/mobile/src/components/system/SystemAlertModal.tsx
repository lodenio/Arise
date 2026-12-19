import type { PanelVariant } from "@arise/shared";
import { Modal, View } from "react-native";
import { SystemButton } from "./SystemButton";
import { SystemPanel } from "./SystemPanel";
import { SystemText } from "./SystemText";
import type { HeaderBadgeType } from "./ornamentUtils";

export type SystemAlertKind = "ALARM" | "MESSAGE" | "REWARD";

const ALERT_BADGE_MAP: Record<SystemAlertKind, { title: string; badge: HeaderBadgeType }> = {
  ALARM: { title: "ALARM", badge: "alert" },
  MESSAGE: { title: "MESSAGE", badge: "message" },
  REWARD: { title: "QUEST REWARD", badge: "reward" },
};

export interface SystemAlertModalProps {
  visible: boolean;
  kind?: SystemAlertKind;
  variant?: PanelVariant;
  lines: ReadonlyArray<string>;
  promptText?: string;
  acceptLabel?: string;
  refuseLabel?: string;
  loading?: boolean;
  onAccept?: () => void;
  onRefuse?: () => void;
  onClose?: () => void;
}

/**
 * Reusable Solo Leveling System modal for ALARM, MESSAGE, and QUEST REWARD notices.
 */
export function SystemAlertModal({
  visible,
  kind = "ALARM",
  variant = "BLUE",
  lines,
  promptText,
  acceptLabel,
  refuseLabel,
  loading = false,
  onAccept,
  onRefuse,
  onClose,
}: SystemAlertModalProps) {
  const { title, badge } = ALERT_BADGE_MAP[kind];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        className="flex-1 items-center justify-center px-5"
        style={{ backgroundColor: "rgba(2, 6, 18, 0.85)" }}
      >
        <View className="w-full max-w-[420px]">
          <SystemPanel variant={variant} title={title} badge={badge} onClose={onClose}>
            <View className="items-center gap-2 py-2">
              {lines.map((line, index) => (
                <SystemText
                  key={`${index}-${line}`}
                  text={line}
                  preset="sectionHeading"
                  align="center"
                />
              ))}

              {promptText && (
                <View className="mt-3">
                  <SystemText text={promptText} preset="bodyDirective" align="center" />
                </View>
              )}

              {(onAccept || onRefuse) && (
                <View className="mt-5 flex-row flex-wrap items-center justify-center gap-4">
                  {onAccept && (
                    <SystemButton
                      label={acceptLabel ?? "ACCEPT"}
                      tone="primary"
                      loading={loading}
                      onPress={onAccept}
                    />
                  )}
                  {onRefuse && (
                    <SystemButton
                      label={refuseLabel ?? "REFUSE"}
                      tone="secondary"
                      disabled={loading}
                      onPress={onRefuse}
                    />
                  )}
                </View>
              )}
            </View>
          </SystemPanel>
        </View>
      </View>
    </Modal>
  );
}
