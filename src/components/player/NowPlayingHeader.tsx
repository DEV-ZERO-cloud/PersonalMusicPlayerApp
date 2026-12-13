import React from 'react';
import { Box, TextComponent, IconButton, Icon, AlbumArt, Eyebrow } from '../ui';
import { useCurrentTrack, usePlayer, usePlaying, useShuffle, useRepeatMode, useProgress, useCurrentIndex, useQueue } from '../../hooks/useStores';
import { formatTime } from '../../utils/format';
import { mockTracks } from '../../utils/mockData';

export const NowPlayingHeader = () => {
  const currentTrack = useCurrentTrack();
  const playing = usePlaying();
  const progress = useProgress();
  const shuffle = useShuffle();
  const repeatMode = useRepeatMode();
  const currentIndex = useCurrentIndex();
  const queue = useQueue();
  const { togglePlay, next, previous, setShuffle, setRepeatMode } = usePlayer();

  const activeTrack = queue[currentIndex]?.track || currentTrack || mockTracks[0];
  const liked = activeTrack?.liked || false;

  return (
    <Box px={4} py={3} gap={4} style={styles.container}>
      <Box row justifyContent="between" style={styles.toolbar}>
        <IconButton icon={<Icon name="arrow-down" size={24} />} label="Volver al inicio" onPress={() => {}} />
        <Eyebrow>REPRODUCIENDO</Eyebrow>
        <IconButton icon={<Icon name="list-music" size={24} />} label="Abrir cola" onPress={() => {}} />
      </Box>

      <Box center gap={6} style={styles.artworkContainer}>
        <Box style={{ width: 280, height: 280, borderRadius: 14, overflow: 'hidden', backgroundColor: '#16161d' }}>
          <AlbumArt source={activeTrack?.artwork} size="xxl" borderRadius="xl" />
        </Box>
        <Box style={styles.editHint}>
          <Icon name="sliders" size={14} color="white" />
          <TextComponent variant="labelSmall" color="white">Editar canción</TextComponent>
        </Box>
      </Box>

      <Box gap={2} style={styles.trackInfo}>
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
    </Box>
  );
};

const styles = {
  container: {
    paddingTop: 12,
    paddingBottom: 8,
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
};