import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { ImageBackground } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { MountainSnow } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/src/theme";
import { Heading } from "./ui/Text";

interface AuthLayoutProps {
  title: string;
  /** Zachęta na zdjęciu nad formularzem. */
  text: string;
  children: React.ReactNode;
}

/** Logowanie i rejestracja: zdjęcie na górze, formularz pod nim. */
const AuthLayout = ({ title, text, children }: AuthLayoutProps) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <StatusBar style="light" />
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom }}
      >
        <ImageBackground source={require("@/assets/photos/hero.webp")}>
          <LinearGradient
            colors={["rgba(5,12,40,0.35)", "rgba(5,12,40,0.9)"]}
            style={{
              gap: 72,
              paddingTop: insets.top + 20,
              paddingHorizontal: 24,
              paddingBottom: 28,
            }}
          >
            <View className="flex-row items-center gap-2">
              <MountainSnow size={26} color="#ffffff" />
              <Heading className="text-2xl text-white">HikeUp</Heading>
            </View>
            <Heading className="text-2xl text-white">{text}</Heading>
          </LinearGradient>
        </ImageBackground>
        <View className="w-full max-w-md gap-6 self-center px-6 py-8">
          <Heading className="text-3xl">{title}</Heading>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AuthLayout;
