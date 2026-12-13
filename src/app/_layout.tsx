import React from 'react';
import { Stack } from 'expo-router';
import { MiniPlayer } from '../components/player/MiniPlayer';
import { ToastContainer } from '../components/ui/Toast';
import { useUI } from '../hooks/useStores';

export default function RootLayout() {
  const { toasts, removeToast } = useUI();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0d0d11' },
        cardStyle: { backgroundColor: '#0d0d11' },
        cardOverlayEnabled: true,
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        cardStyleInterpolator: ({ current: { progress } }) => ({
          cardStyle: {
            opacity: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1],
            }),
          },
          overlayStyle: {
            opacity: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.5],
            }),
          },
        }),
      }}
    >
      <Stack.Screen name="(tabs)" options={{ presentation: 'card' }} />
      <Stack.Screen name="modal/player" options={{ presentation: 'transparentModal' }} />
      <Stack.Screen name="modal/queue" options={{ presentation: 'transparentModal' }} />
      <Stack.Screen name="modal/edit" options={{ presentation: 'transparentModal' }} />
    </Stack>
  );
}