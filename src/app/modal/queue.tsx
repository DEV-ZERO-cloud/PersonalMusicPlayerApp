import React from 'react';
import { SafeAreaView, StyleSheet, BackHandler } from 'react-native';
import { useEffect } from 'react';
import { QueueScreen } from '../../screens/QueueScreen';
import { useUI } from '../../hooks/useStores';

export default function QueueModal() {
  const { closeSheet } = useUI();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeSheet('queue');
      return true;
    });
    return () => subscription.remove();
  }, [closeSheet]);

  return (
    <SafeAreaView style={styles.container}>
      <QueueScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d11',
  },
});