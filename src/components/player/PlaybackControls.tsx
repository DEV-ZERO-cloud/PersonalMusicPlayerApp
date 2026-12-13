import React from 'react';
import { Box } from '../ui';
import { IconButton, Icon } from '../ui';
import { usePlaying, useShuffle, useRepeatMode, usePlayer } from '../../hooks/useStores';

export const PlaybackControls = () => {
  const playing = usePlaying();
  const shuffle = useShuffle();
  const repeatMode = useRepeatMode();
  const { togglePlay, next, previous, setShuffle, setRepeatMode } = usePlayer();

  return (
    <Box row center justifyContent="space-between" px={1} style={styles.container}>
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
        icon={<Icon name={repeatMode === 'off' ? 'repeat' : repeatMode === 'one' ? 'repeat-1' : 'repeat'} size={24} color={repeatMode !== 'off' ? 'primary' : 'muted'} />}
        label="Repetir"
        onPress={() => setRepeatMode(repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off')}
      />
    </Box>
  );
};

const styles = {
  container: {
    paddingHorizontal: 1,
  },
  playButton: {
    width: 62,
    height: 62,
    borderRadius: 40,
    backgroundColor: '#346cfa',
  },
};