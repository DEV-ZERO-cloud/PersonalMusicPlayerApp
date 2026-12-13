import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Dimensions, View } from 'react-native';
import { Box, TextComponent, IconButton, SliderComponent, Icon, PrimaryButton, Eyebrow, HeadlineSmall, BodySmall } from '../components/ui';
import { useCurrentTrack, usePlaying, useProgress, useRepeatMode, useShuffle, useVolume, useCurrentIndex, useQueue, usePlayer } from '../hooks/useStores';
import { mockTracks } from '../utils/mockData';
import { formatTime, formatTimeRemaining } from '../utils/format';

const { width: viewportWidth, height: viewportHeight } = Dimensions.get('window');
const playerArtworkSize = Math.min(viewportWidth - 36, viewportHeight < 700 ? 200 : 300);

export const PlayerScreen = () => {
  const currentTrack = useCurrentTrack();
  const playing = usePlaying();
  const progress = useProgress();
  const repeatMode = useRepeatMode();
  const shuffle = useShuffle();
  const volume = useVolume();
  const currentIndex = useCurrentIndex();
  const queue = useQueue();
  const { next, previous, togglePlay, setRepeatMode, setShuffle } = usePlayer();

  const activeTrack = useMemo(() => queue[currentIndex]?.track || currentTrack || mockTracks[0], [queue, currentIndex, currentTrack]);
  const liked = activeTrack?.liked || false;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Box row justifyContent="space-between" px={2} py={1} style={styles.toolbar}>
        <IconButton icon={<Icon name="arrow-down" size={24} />} label="Volver al inicio" onPress={() => {}} />
        <Eyebrow>REPRODUCIENDO</Eyebrow>
        <IconButton icon={<Icon name="list-music" size={24} />} label="Abrir cola" onPress={() => {}} />
      </Box>

      <Box center gap={6} style={styles.artworkContainer}>
        <Box
          style={{
            width: playerArtworkSize,
            height: playerArtworkSize,
            borderRadius: 14,
            overflow: 'hidden',
            backgroundColor: '#16161d',
          }}
        >
          <Icon name="music" size={playerArtworkSize * 0.3} color="muted" />
        </Box>
        <Box style={styles.editHint}>
          <Icon name="sliders" size={14} color="white" />
          <TextComponent variant="labelSmall" color="white">Editar canción</TextComponent>
        </Box>
      </Box>

      <Box px={4} py={3} gap={2} style={styles.trackInfo}>
        <Box flex={1} minWidth={0}>
          <TextComponent variant="headlineMedium" numberOfLines={1} style={styles.trackTitle}>{activeTrack?.title}</TextComponent>
          <TextComponent variant="bodySmall" color="muted" numberOfLines={1} style={styles.trackSubtitle}>
            {activeTrack?.artist} · {activeTrack?.album}
          </TextComponent>
        </Box>
        <IconButton
          icon={<Icon name={liked ? 'heart' : 'heart'} size={24} color={liked ? 'primary' : 'muted'} fill={liked ? 'primary' : 'transparent'} />}
          label={liked ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          onPress={() => {}}
        />
      </Box>

      <Box px={4} py={2} style={styles.scrubber}>
        <SliderComponent
          value={progress}
          onValueChange={() => {}}
          minTrackColor="primary"
          maxTrackColor="surfaceContainer"
          thumbColor="white"
          thumbSize={16}
          trackHeight={4}
        />
        <Box row justifyContent="space-between" mt={2} px={1}>
          <BodySmall color="muted" style={styles.timeText}>1:42</BodySmall>
          <BodySmall color="muted" style={styles.timeText}>{formatTime(activeTrack?.duration || 0)}</BodySmall>
        </Box>
      </Box>

      <Box row center justifyContent="space-between" px={4} py={4} style={styles.controls}>
        <IconButton
          icon={<Icon name={shuffle ? 'shuffle' : 'shuffle'} size={24} color={shuffle ? 'primary' : 'muted'} />}
          label="Reproducción aleatoria"
          onPress={() => setShuffle(!shuffle)}
        />
        <IconButton
          icon={<Icon name="skip-back" size={32} fill="white" />}
          label="Anterior"
          size="lg"
          onPress={previous}
        />
        <Box center style={styles.playButton}>
          <IconButton
            icon={<Icon name={playing ? 'pause' : 'play'} size={24} color="white" />}
            variant="filled"
            size="xl"
            onPress={togglePlay}
            label={playing ? 'Pausar' : 'Reproducir'}
          />
        </Box>
        <IconButton
          icon={<Icon name="skip-forward" size={32} fill="white" />}
          label="Siguiente"
          size="lg"
          onPress={next}
        />
        <IconButton
          icon={<Icon name={repeatMode === 'off' ? 'repeat' : 'repeat'} size={24} color={repeatMode !== 'off' ? 'primary' : 'muted'} />}
          label="Repetir"
          onPress={() => setRepeatMode(repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off')}
        />
      </Box>

      <Box row justifyContent="space-between" px={4} py={3} borderTopWidth={1} borderTopColor="border" style={styles.footer}>
        <Box row center gap={2}>
          <Icon name="volume" size={17} color="muted" />
          <BodySmall color="muted">Este dispositivo</BodySmall>
        </Box>
        <Box row center gap={2} style={{ flexDirection: 'row-reverse' }}>
          <Icon name="list-music" size={17} color="white" />
          <BodySmall color="white">Cola</BodySmall>
        </Box>
      </Box>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingTop: 12,
    paddingBottom: 20,
  },
  toolbar: {
    marginTop: -8,
    marginHorizontal: -8,
  },
  artworkContainer: {
    marginTop: 8,
    marginBottom: 4,
  },
  editHint: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 9999,
    backgroundColor: 'rgba(13, 13, 17, 0.87)',
  },
  trackInfo: {
    gap: 2,
  },
  trackTitle: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  trackSubtitle: {
    marginTop: 5,
    fontSize: 12,
  },
  scrubber: {
    marginTop: 4,
  },
  timeText: {
    fontSize: 9,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    paddingHorizontal: 1,
  },
  playButton: {
    width: 62,
    height: 62,
    borderRadius: 40,
    backgroundColor: '#346cfa',
  },
  footer: {
    marginTop: 'auto',
  },
});