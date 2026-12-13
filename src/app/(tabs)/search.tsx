import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { SearchScreen } from '../../screens/SearchScreen';
import { MiniPlayer } from '../../components/player/MiniPlayer';

export default function SearchTab() {
  return (
    <SafeAreaView style={styles.container}>
      <SearchScreen />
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