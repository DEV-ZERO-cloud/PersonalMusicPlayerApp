import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { registerAll, defaultConfig, createConfig } from '../backend/di';
import { MMKVStorage } from '../backend/infrastructure/storage/MMKVStorage';
import { TrackPlayerAdapter } from '../backend/infrastructure/audio/TrackPlayerAdapter';
import { ExpoFileSystem } from '../backend/infrastructure/filesystem/ExpoFileSystem';
import { ID3Parser } from '../backend/infrastructure/metadata/ID3Parser';
import { ExpoNotifications } from '../backend/infrastructure/notifications/ExpoNotifications';
import { ExpoBackgroundTask } from '../backend/infrastructure/background/ExpoBackgroundTask';

export default function RootLayout() {
  const [initialized, setInitialized] = useState(false);
  const [initError, setInitError] = useState<Error | null>(null);

  useEffect(() => {
    const initialize = async () => {
      try {
        const storage = new MMKVStorage(defaultConfig.storage.mmkvInstanceId);
        const audioPlayer = new TrackPlayerAdapter();
        const fileSystem = new ExpoFileSystem();
        const metadata = new ID3Parser();
        const notifications = new ExpoNotifications();
        const backgroundTask = new ExpoBackgroundTask();

        await audioPlayer.initialize();

        const config = createConfig();

        registerAll(config, {
          storage,
          audioPlayer,
          fileSystem,
          metadata,
          notifications,
          backgroundTask,
        });

        setInitialized(true);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setInitError(error as Error);
      }
    };

    initialize();
  }, []);

  if (initError) {
    return (
      <Stack>
        <React.Fragment>
          <Text style={{ padding: 20, color: 'red', textAlign: 'center' }}>
            Failed to initialize app: {initError.message}
          </Text>
        </React.Fragment>
      </Stack>
    );
  }

  if (!initialized) {
    return (
      <Stack>
        <React.Fragment>
          <Text style={{ padding: 20, textAlign: 'center' }}>Loading...</Text>
        </React.Fragment>
      </Stack>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#11131b' },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="modals/queue" options={{ presentation: 'pageSheet' }} />
      <Stack.Screen name="modals/edit-track" options={{ presentation: 'pageSheet' }} />
    </Stack>
  );
}

const Text = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <div style={style}>{children}</div>
);