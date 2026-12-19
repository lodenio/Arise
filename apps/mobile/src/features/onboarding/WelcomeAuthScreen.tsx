import {
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  type PlayerProfile,
} from "@arise/shared";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SystemButton, SystemPanel, SystemText } from "@/components/system";
import { AriseApiError, ariseApi } from "@/services/api/client";
import {
  DAILY_UNREAD_MESSAGE_LINES,
  GROWTH_ALARM_LINES,
  WELCOME_ALARM_LINES,
  nextAwakeningStep,
  validateAuthForm,
  type AuthMode,
  type AwakeningStep,
} from "./onboardingMachine";

export interface WelcomeAuthScreenProps {
  onAuthenticated: (player: PlayerProfile) => void;
}

function SystemField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  autoCapitalize = "none",
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "words";
}) {
  const theme = SYSTEM_PANEL_THEMES.BLUE;

  return (
    <View className="w-full gap-1.5">
      <Text
        className="uppercase"
        style={{
          color: SYSTEM_SEMANTIC_COLORS.iceCyan,
          fontFamily: SYSTEM_FONTS.displaySemiBold,
          fontSize: 14,
          letterSpacing: 1,
        }}
      >
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.mutedTextColor}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        className="w-full px-3.5 py-2.5"
        style={{
          backgroundColor: theme.insetSurface,
          borderWidth: 1,
          borderColor: theme.borderColor,
          borderRadius: 2,
          color: theme.bodyTextColor,
          fontFamily: SYSTEM_FONTS.techSemiBold,
          fontSize: 16,
        }}
      />
    </View>
  );
}

/**
 * Three-step Solo Leveling Awakening sequence (`ALARM_WELCOME` -> `ALARM_GROWTH`
 * -> `AUTH_FORM` -> `MESSAGE_DAILY_UNREAD`) wired to the Arise auth backend.
 */
export function WelcomeAuthScreen({ onAuthenticated }: WelcomeAuthScreenProps) {
  const [step, setStep] = useState<AwakeningStep>("ALARM_WELCOME");
  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [playerName, setPlayerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingPlayer, setPendingPlayer] = useState<PlayerProfile | null>(null);

  const handleAcceptWelcome = () => {
    setErrorMsg(null);
    setStep(nextAwakeningStep("ALARM_WELCOME"));
  };

  const handleAcceptGrowth = () => {
    setErrorMsg(null);
    setAuthMode("register");
    setStep(nextAwakeningStep("ALARM_GROWTH"));
  };

  const handleRefuseGrowth = () => {
    setErrorMsg("THE SYSTEM REQUIRES YOUR ACCEPTANCE TO INITIALIZE PLAYER GROWTH.");
  };

  const handleSkipToLogin = () => {
    setErrorMsg(null);
    setAuthMode("login");
    setStep("AUTH_FORM");
  };

  const handleSubmitAuth = async () => {
    setErrorMsg(null);
    const validation = validateAuthForm(authMode, { email, password, playerName });
    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      const session =
        validation.mode === "register"
          ? await ariseApi.register(validation.payload)
          : await ariseApi.login(validation.payload);

      if (validation.mode === "login") {
        onAuthenticated(session.player);
        return;
      }

      setPendingPlayer(session.player);
      setStep("MESSAGE_DAILY_UNREAD");
    } catch (error) {
      if (error instanceof AriseApiError) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg("Unable to reach the Arise System server.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenUnreadQuest = () => {
    if (pendingPlayer) {
      onAuthenticated(pendingPlayer);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
      style={{ backgroundColor: SYSTEM_PANEL_THEMES.BLUE.gradientColors[0] }}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 20,
          paddingVertical: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-[440px] self-center">
          {step === "ALARM_WELCOME" && (
            <SystemPanel title="ALARM" badge="alert">
              <View className="items-center gap-5 py-3">
                {WELCOME_ALARM_LINES.map((line) => (
                  <SystemText key={line} text={line} preset="panelTitle" align="center" />
                ))}
                <SystemButton label="ACCEPT" tone="primary" onPress={handleAcceptWelcome} />
                <Pressable onPress={handleSkipToLogin} hitSlop={8}>
                  <SystemText
                    text="[[cyan:EXISTING PLAYER? SIGN IN]]"
                    preset="statBonus"
                    align="center"
                  />
                </Pressable>
              </View>
            </SystemPanel>
          )}

          {step === "ALARM_GROWTH" && (
            <SystemPanel title="ALARM" badge="alert">
              <View className="items-center gap-4 py-3">
                {GROWTH_ALARM_LINES.map((line) => (
                  <SystemText key={line} text={line} preset="sectionHeading" align="center" />
                ))}
                {errorMsg && (
                  <SystemText
                    text={`[[red:WARNING!]] - ${errorMsg}`}
                    preset="statBonus"
                    align="center"
                  />
                )}
                <View className="mt-2 flex-row flex-wrap items-center justify-center gap-4">
                  <SystemButton label="ACCEPT" tone="primary" onPress={handleAcceptGrowth} />
                  <SystemButton label="REFUSE" tone="secondary" onPress={handleRefuseGrowth} />
                </View>
              </View>
            </SystemPanel>
          )}

          {step === "AUTH_FORM" && (
            <SystemPanel
              title={authMode === "register" ? "PLAYER AWAKENING" : "PLAYER LOGIN"}
              badge="alert"
            >
              <View className="gap-4 py-2">
                {authMode === "register" && (
                  <SystemField
                    label="PLAYER NAME"
                    value={playerName}
                    onChangeText={setPlayerName}
                    placeholder="Enter hunter name"
                    autoCapitalize="words"
                  />
                )}
                <SystemField
                  label="EMAIL"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="hunter@example.com"
                />
                <SystemField
                  label="PASSWORD"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimum 10 characters"
                  secureTextEntry
                />

                {errorMsg && (
                  <SystemText
                    text={`[[red:WARNING!]] - ${errorMsg}`}
                    preset="statBonus"
                    align="center"
                  />
                )}

                <View className="mt-2 flex-row flex-wrap items-center justify-center gap-4">
                  <SystemButton
                    label={authMode === "register" ? "ACCEPT" : "ENTER"}
                    tone="primary"
                    loading={submitting}
                    onPress={handleSubmitAuth}
                  />
                  <SystemButton
                    label={authMode === "register" ? "LOGIN INSTEAD" : "NEW PLAYER"}
                    tone="secondary"
                    disabled={submitting}
                    onPress={() => {
                      setErrorMsg(null);
                      setAuthMode((prev) => (prev === "register" ? "login" : "register"));
                    }}
                  />
                </View>
              </View>
            </SystemPanel>
          )}

          {step === "MESSAGE_DAILY_UNREAD" && (
            <SystemPanel title="MESSAGE" badge="message">
              <View className="items-center gap-4 py-3">
                {DAILY_UNREAD_MESSAGE_LINES.map((line) => (
                  <SystemText key={line} text={line} preset="sectionHeading" align="center" />
                ))}
                <View className="mt-2">
                  <SystemButton label="ACCEPT" tone="primary" onPress={handleOpenUnreadQuest} />
                </View>
              </View>
            </SystemPanel>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
