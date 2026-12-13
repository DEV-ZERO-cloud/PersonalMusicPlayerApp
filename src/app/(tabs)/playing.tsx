import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { PlayerScreen } from '../../screens/PlayerScreen';

export default function PlayingTab() {
  return (
    <SafeAreaView style={styles.container}>
      <PlayerScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d11',
  },
});