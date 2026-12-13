import React from 'react';
import { Box, TextComponent, IconButton, Icon, AlbumArt, PrimaryButton, Eyebrow } from '../ui';
import { Track } from '../../types/music';

interface QueueHeaderProps {
  currentTrack: Track | null;
  queueLength: number;
  totalDuration: number;
  onClose: () => void;
  onClear: () => void;
  onPlayPause: () => void;
  playing: boolean;
}

export const QueueHeader = ({
  currentTrack,
  queueLength,
  totalDuration,
  onClose,
  onClear,
  onPlayPause,
  playing,
}: QueueHeaderProps) => {
  return (
    <Box gap={4} style={styles.container}>
      <Box row justifyContent="between" style={styles.handleRow}>
        <Box width={36} height={4} borderRadius="full" bg="border" center />
      </Box>

      <Box row justifyContent="between" px={4} py={2} style={styles.headerRow}>
        <Box gap={1}>
          <TextComponent variant="headlineMedium">Cola</TextComponent>
          <TextComponent variant="bodyMedium" color="muted">
            {queueLength} canciones · {Math.floor(totalDuration / 60)}:{String(totalDuration % 60).padStart(2, '0')}
          </TextComponent>
        </Box>
        <Box row center gap={2}>
          <Box
            px={3}
            py={1.5}
            borderRadius="full"
            bg="surface"
            borderWidth={1}
            borderColor="border"
            onPress={onClear}
            style={styles.clearButton}
          >
            <TextComponent variant="labelMedium" color="muted">Limpiar</TextComponent>
          </Box>
          <IconButton
            icon={<Icon name="keyboard-arrow-down" size={20} />}
            variant="filled"
            size="sm"
            onPress={onClose}
            label="Cerrar cola"
          />
        </Box>
      </Box>

      {currentTrack && (
        <Box px={4} py={2} bg="surface" borderRadius="md" borderWidth={1} borderColor="border" style={styles.nowPlayingCard}>
          <Box row center gap={3} style={styles.nowPlayingContent}>
            <AlbumArt source={currentTrack.artwork} size={38} borderRadius="md" />
            <Box flex={1} minWidth={0} ml={2}>
              <Box row center gap={2}>
                <Box width={6} height={6} borderRadius="full" bg="primary" />
                <TextComponent variant="labelSmall" color="primary">SONANDO AHORA</TextComponent>
              </Box>
              <TextComponent variant="bodyMedium" numberOfLines={1}>{currentTrack.title}</TextComponent>
              <TextComponent variant="bodySmall" color="muted" numberOfLines={1}>{currentTrack.artist}</TextComponent>
            </Box>
            <Box
              p={2}
              bg="primary"
              borderRadius="full"
              center
              onPress={onPlayPause}
              style={styles.playPauseButton}
            >
              <Icon name={playing ? 'pause' : 'play'} size={24} color="white" />
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

const styles = {
  container: {
    paddingTop: 8,
  },
  handleRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: {
    marginTop: -4,
  },
  clearButton: {
    marginRight: 8,
  },
  nowPlayingCard: {
    marginTop: 8,
  },
  nowPlayingContent: {
    alignItems: 'center',
  },
  playPauseButton: {
    width: 44,
    height: 44,
  },
};