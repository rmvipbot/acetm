import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { processQueue } from '@/lib/offline-queue';
import NetInfo from '@react-native-community/netinfo';

export default function RootLayout() {
  useEffect(() => {
    // Process queue when app comes online
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        processQueue();
      }
    });

    // Also process on mount if online
    NetInfo.fetch().then((state) => {
      if (state.isConnected) {
        processQueue();
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

