import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { HomeScreen } from '../../screens/HomeScreen';
import { MiniPlayer } from '../../components/player/MiniPlayer';

export default function HomeTab() {
  return (
    <SafeAreaView style={styles.container}>
      <HomeScreen />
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