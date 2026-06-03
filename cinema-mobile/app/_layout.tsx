// app/_layout.tsx
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { AuthProvider } from '../src/contexts/AuthContext';
import { ToastProvider } from '../src/contexts/ToastContext';
import { initDb } from '../src/db/database';
import { Colors } from '../src/constants/colors';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      // Inicializa o banco SQLite
      initDb().catch(console.error);
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AuthProvider>
      <ToastProvider>
        <View style={{ flex: 1, backgroundColor: Colors.bg }}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="compra/[sessaoId]"
              options={{
                headerShown: true,
                headerTitle: 'Comprar Ingresso',
                headerStyle: { backgroundColor: Colors.card },
                headerTintColor: Colors.textPrimary,
                headerTitleStyle: { fontFamily: 'Inter_600SemiBold' },
              }}
            />
            <Stack.Screen
              name="compra/comprovante/[pedidoId]"
              options={{
                headerShown: true,
                headerTitle: 'Comprovante',
                headerStyle: { backgroundColor: Colors.card },
                headerTintColor: Colors.textPrimary,
                headerTitleStyle: { fontFamily: 'Inter_600SemiBold' },
              }}
            />
          </Stack>
        </View>
      </ToastProvider>
    </AuthProvider>
  );
}
