import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import FlashMessage from 'react-native-flash-message';
import { useAuthStore } from '../store/authStore';
import { useConfigStore } from '../store/configStore';

export default function RootLayout() {
  const loadUser = useAuthStore((state) => state.loadUser);
  const loadConfig = useConfigStore((state) => state.loadConfig);

  useEffect(() => {
    // Cargar configuración de la app y usuario al iniciar
    loadConfig();
    loadUser();
    
    // Recargar configuración cada 5 minutos
    const configInterval = setInterval(() => {
      loadConfig();
    }, 5 * 60 * 1000);

    return () => clearInterval(configInterval);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
      </Stack>
      <FlashMessage position="top" />
    </GestureHandlerRootView>
  );
}
