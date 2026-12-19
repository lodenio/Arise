import "./global.css";
import { SYSTEM_PANEL_THEMES, type PlayerProfile } from "@arise/shared";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SystemButton, SystemPanel, SystemText } from "@/components/system";
import { WelcomeAuthScreen } from "@/features/onboarding";
import { ariseApi } from "@/services/api/client";
import { defaultTokenStore } from "@/services/api/tokenStore";
import { useSystemFonts } from "@/theme/fonts";

export default function App() {
  const [fontsLoaded] = useSystemFonts();
  const [checkingSession, setCheckingSession] = useState(true);
  const [player, setPlayer] = useState<PlayerProfile | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const tokens = await defaultTokenStore.getTokens();
        if (!tokens) {
          return;
        }
        const { player: currentPlayer } = await ariseApi.getMe();
        if (active) {
          setPlayer(currentPlayer);
        }
      } catch {
        // Invalid or expired session falls back to WelcomeAuthScreen
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (!fontsLoaded || checkingSession) {
    return (
      <SafeAreaProvider>
        <View
          className="flex-1 items-center justify-center px-6"
          style={{ backgroundColor: SYSTEM_PANEL_THEMES.BLUE.gradientColors[0] }}
        >
          <StatusBar style="light" />
          <SystemText text="[INITIALIZING SYSTEM...]" preset="sectionHeading" align="center" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {!player ? (
        <WelcomeAuthScreen onAuthenticated={setPlayer} />
      ) : (
        <View
          className="flex-1 items-center justify-center px-5"
          style={{ backgroundColor: SYSTEM_PANEL_THEMES.BLUE.gradientColors[0] }}
        >
          <View className="w-full max-w-[440px]">
            <SystemPanel title="ALARM" badge="alert">
              <View className="items-center gap-4 py-3">
                <SystemText
                  text={`[WELCOME BACK, [[green:${player.name}]].]`}
                  preset="sectionHeading"
                  align="center"
                />
                <SystemText
                  text={`LEVEL ${player.level} · REMAINING POINTS: [[cyan:${player.remainingPoints}]]`}
                  preset="bodyDirective"
                  align="center"
                />
                <SystemButton
                  label="LOGOUT"
                  tone="secondary"
                  onPress={async () => {
                    await ariseApi.logout();
                    setPlayer(null);
                  }}
                />
              </View>
            </SystemPanel>
          </View>
        </View>
      )}
    </SafeAreaProvider>
  );
}
