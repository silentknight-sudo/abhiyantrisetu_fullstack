import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, Text, useColorScheme, View } from 'react-native';
import { queryClient } from '@/lib/api';
import { IS_PARTNER } from '@/lib/config';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { SessionProvider, useSession } from '@/lib/session';
import { usePalette } from '@/lib/theme';
import { font } from '@/lib/theme';

void SplashScreen.preventAutoHideAsync();

/** Shown instead of a white crash screen if any screen throws; the user can try again. */
export function ErrorBoundary({ retry }: { error: Error; retry: () => Promise<void> }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: '#102434', textAlign: 'center' }}>
        Something went wrong
      </Text>
      <Text style={{ fontSize: 15, color: '#5b6b78', textAlign: 'center' }}>
        कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।
      </Text>
      <Pressable
        onPress={() => void retry()}
        accessibilityRole="button"
        style={{
          backgroundColor: '#F2861F',
          paddingHorizontal: 28,
          paddingVertical: 14,
          borderRadius: 999,
        }}
      >
        <Text style={{ color: '#fff', fontWeight: '700' }}>Try again / फिर कोशिश करें</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = usePalette();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.background,
      card: c.surface,
      text: c.text,
      border: c.border,
    },
  };
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <I18nProvider>
          <ThemeProvider value={theme}>
            <StatusBar style="auto" />
            <Routes />
          </ThemeProvider>
        </I18nProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

function Routes() {
  const { status } = useSession();
  const { t } = useI18n();
  // Plus Jakarta Sans for headings, Inter for text.
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const ready = status !== 'loading' && (fontsLoaded || Boolean(fontError));
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;
  const signedIn = status === 'signedIn';

  return (
    <Stack
      screenOptions={{
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: font.heading, fontSize: 17 },
      }}
    >
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="requirement/new"
          options={{ title: t('Post a requirement'), presentation: 'modal' }}
        />
        <Stack.Screen name="requirement/[id]" options={{ title: t('Requirement') }} />
        <Stack.Screen name="quote/[id]" options={{ title: t('Quote') }} />
        <Stack.Screen name="job/[id]" options={{ title: t('Job') }} />
        <Stack.Screen name="lead/[id]" options={{ title: t('Lead') }} />
        <Stack.Screen name="assistant" options={{ title: 'Setu AI' }} />
        <Stack.Screen name="calculator" options={{ title: t('Cost calculator') }} />
        <Stack.Screen name="notifications" options={{ title: t('Notifications') }} />
        <Stack.Screen name="earnings" options={{ title: t('Earnings') }} />
        <Stack.Screen name="book/[category]" options={{ title: t('Book a service') }} />
        <Stack.Screen name="book/checkout" options={{ title: t('Checkout') }} />
        <Stack.Screen name="book/pros" options={{ title: t('Choose your professional') }} />
        <Stack.Screen name="book/reviews" options={{ title: t('Reviews') }} />
        <Stack.Screen name="professionals" options={{ title: t('Find a professional') }} />
        <Stack.Screen name="refer" options={{ title: t('Refer and earn') }} />
        <Stack.Screen name="documents" options={{ title: t('My documents') }} />
        <Stack.Screen name="report" options={{ title: t('Report a professional') }} />
        <Stack.Screen name="pillar/[key]" options={{ title: '' }} />
        <Stack.Screen name="service/[slug]" options={{ title: '' }} />
        <Stack.Screen name="care-plans" options={{ title: t('Care plans') }} />
        <Stack.Screen name="society" options={{ title: t('Societies and builders') }} />
        <Stack.Screen
          name="consent"
          options={{ title: t('Before you continue'), gestureEnabled: false }}
        />
        <Stack.Screen
          name="onboarding"
          options={{
            title: IS_PARTNER ? t('Your business') : t('Profile'),
            headerBackVisible: false,
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
