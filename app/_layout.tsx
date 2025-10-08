import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from "react-native-paper";
import { useColorScheme } from "react-native";

// Custom theme with coral/orange as primary color instead of purple
const customLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#FF7F50", // Coral
    primaryContainer: "#FFE5DB",
    secondary: "#FF6B35", // Orange-red
    secondaryContainer: "#FFE0D6",
    tertiary: "#FFB347", // Pastel orange
    tertiaryContainer: "#FFF4E6",
  },
};

const customDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#FF7F50", // Coral
    primaryContainer: "#8B4513",
    secondary: "#FF6B35", // Orange-red
    secondaryContainer: "#8B3A00",
    tertiary: "#FFB347", // Pastel orange
    tertiaryContainer: "#8B6914",
  },
};

function RootLayoutContent() {
  const router = useRouter();
  const { user, isLoadingUser } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup && !isLoadingUser) {
      router.replace("/auth");
    } else if (user && inAuthGroup && !isLoadingUser) {
      router.replace("/");
    }
  }, [user, segments, router, isLoadingUser]);

  return (
    <Stack>
      <StatusBar />
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={!user}>
        <Stack.Screen name="auth" options={{ title: "Authentication" }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? customDarkTheme : customLightTheme;

  return (
    <AuthProvider>
      <PaperProvider theme={theme}>
        <SafeAreaProvider>
          <RootLayoutContent />
        </SafeAreaProvider>
      </PaperProvider>
    </AuthProvider>
  );
}
