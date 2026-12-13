import React, { useMemo } from 'react';
import { View, StyleSheet, Pressable, Dimensions, Animated, Easing, PanResponder } from 'react-native';
import { Box, TextComponent, IconButton, AlbumArt, Icon } from '../../components/ui';
import { useCurrentTrack, usePlaying, useProgress, usePlayer, useUI } from '../../hooks/useStores';
import { mockTracks } from '../../utils/mockData';
import { formatTime } from '../../utils/format';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const MiniPlayer = () => {
  const currentTrack = useCurrentTrack();
  const playing = usePlaying();
  const progress = useProgress();
  const { togglePlay, setProgress } = usePlayer();
  const { miniPlayerVisible, miniPlayerExpanded, setMiniPlayerExpanded, setCurrentScreen } = useUI();

  const track = useMemo(() => currentTrack || mockTracks[0], [currentTrack]);
  const activeTrack = track;

  const translateY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        translateY.stopAnimation();
      },
      onPanResponderMove: (_, gesture) => {
        const newY = gesture.dy;
        if (newY > 0) {
          translateY.setValue(newY);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 100 || gesture.vy > 500) {
          setMiniPlayerExpanded(false);
          Animated.timing(translateY, {
            toValue: 0,
            duration: 250,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            damping: 20,
            stiffness: 300,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const progressWidth = `${progress}%`;

  if (!miniPlayerVisible) return null;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={{
        ...styles.container,
        transform: [{ translateY }],
      }}
    >
      <Pressable onPress={() => setCurrentScreen('player')} style={styles.mainContent} {...panResponder.panHandlers}>
        <AlbumArt source={activeTrack?.artwork} size={42} borderRadius="md" />
        <Box flex={1} minWidth={0} ml={3}>
          <TextComponent variant="titleSmall" numberOfLines={1}>{activeTrack?.title}</TextComponent>
          <TextComponent variant="bodySmall" color="muted" numberOfLines={1}>
            {activeTrack?.artist} · {activeTrack?.album}
          </TextComponent>
        </Box>
        <IconButton
          variant="filled"
          size="md"
          icon={<Icon name={playing ? 'pause' : 'play'} size={17} color="#0d0d11" />}
          onPress={togglePlay}
          label={playing ? 'Pausar' : 'Reproducir'}
        />
      </Pressable>

      <View style={[styles.progressBar, { width: progressWidth }]} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    zIndex: 400,
  },
  mainContent: {
    backgroundColor: '#16161d',
    borderWidth: 1,
    borderColor: '#24242a',
    borderRadius: 15,
    padding: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 2,
    backgroundColor: '#24242a',
    borderRadius: 1,
    overflow: 'hidden',
  },
});