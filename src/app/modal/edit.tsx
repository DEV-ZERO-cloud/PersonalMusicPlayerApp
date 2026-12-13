import React from 'react';
import { SafeAreaView, StyleSheet, BackHandler } from 'react-native';
import { useEffect } from 'react';
import { EditTrackScreen } from '../../screens/EditTrackScreen';
import { useUI } from '../../hooks/useStores';

export default function EditModal() {
  const { closeSheet } = useUI();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeSheet('edit');
      return true;
    });
    return () => subscription.remove();
  }, [closeSheet]);

  return (
    <SafeAreaView style={styles.container}>
      <EditTrackScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d11',
  },
});