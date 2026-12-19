import "./global.css";
import { SYSTEM_FONTS, SYSTEM_PANEL_THEMES, SYSTEM_SEMANTIC_COLORS } from "@arise/shared";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSystemFonts } from "@/theme/fonts";

export default function App() {
  const [fontsLoaded] = useSystemFonts();

  return (
    <SafeAreaProvider>
      <View
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: SYSTEM_PANEL_THEMES.BLUE.gradientColors[0] }}
      >
        <StatusBar style="light" />
        <Text
          className="text-center uppercase tracking-widest"
          style={{
            color: SYSTEM_SEMANTIC_COLORS.iceCyan,
            fontFamily: fontsLoaded ? SYSTEM_FONTS.displayBold : undefined,
            fontSize: 24,
          }}
        >
          [ARISE SYSTEM BOOTSTRAP READY]
        </Text>
      </View>
    </SafeAreaProvider>
  );
}
