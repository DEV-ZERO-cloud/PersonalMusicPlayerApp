import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { LibraryScreen } from '../../screens/LibraryScreen';
import { MiniPlayer } from '../../components/player/MiniPlayer';

export default function LibraryTab() {
  return (
    <SafeAreaView style={styles.container}>
      <LibraryScreen />
      <MiniPlayer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d11',
  },
});