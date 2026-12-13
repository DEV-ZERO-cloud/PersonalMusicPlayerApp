import React from 'react';
import { Box, TextComponent, SliderComponent } from '../ui';
import { useProgress, useCurrentTrack, usePlayer } from '../../hooks/useStores';
import { formatTime } from '../../utils/format';

export const Scrubber = () => {
  const progress = useProgress();
  const currentTrack = useCurrentTrack();
  const { setProgress } = usePlayer();

  return (
    <Box style={styles.container}>
      <SliderComponent
        value={progress}
        onValueChange={setProgress}
        minTrackColor="primary"
        maxTrackColor="surfaceContainer"
        thumbColor="white"
        thumbSize={16}
        trackHeight={4}
      />
      <Box row justifyContent="between" mt={2} px={1}>
        <TextComponent variant="labelSmall" color="muted" style={styles.timeText}>1:42</TextComponent>
        <TextComponent variant="labelSmall" color="muted" style={styles.timeText}>
          {formatTime(currentTrack?.duration || 0)}
        </TextComponent>
      </Box>
    </Box>
  );
};

const styles = {
  container: {
    marginTop: 4,
  },
  timeText: {
    fontSize: 9,
    fontVariant: ['tabular-nums'] as any,
  },
};