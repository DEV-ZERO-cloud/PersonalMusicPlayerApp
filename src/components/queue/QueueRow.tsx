import React from 'react';
import { Box, TextComponent, AlbumArt, IconButton, Icon, Chip } from '../ui';
import { QueueItem } from '../../types/music';

interface QueueRowProps {
  item: QueueItem;
  index: number;
  isPlaying: boolean;
  onPress?: () => void;
  onFavoritePress?: () => void;
  onDragPress?: () => void;
}

export const QueueRow = ({
  item,
  index,
  isPlaying,
  onPress,
  onFavoritePress,
  onDragPress,
}: QueueRowProps) => {
  return (
    <Box row center gap={3} py={2} onPress={onPress} style={styles.row}>
      <Box width={22} center>
        <TextComponent
          variant="labelSmall"
          color={isPlaying ? 'primary' : 'muted'}
          style={{ textAlign: 'center', fontSize: 10 }}
        >
          {isPlaying ? '♪' : String(index + 1).padStart(2, '0')}
        </TextComponent>
      </Box>
      <AlbumArt source={item.track.artwork} size={42} borderRadius="md" />
      <Box flex={1} minWidth={0} ml={2}>
        <TextComponent
          variant="titleSmall"
          numberOfLines={1}
          color={isPlaying ? 'primary' : 'white'}
        >
          {item.track.title}
        </TextComponent>
        <TextComponent variant="bodySmall" color="muted" numberOfLines={1}>
          {item.track.artist} · {Math.floor(item.track.duration / 60)}:{String(item.track.duration % 60).padStart(2, '0')}
        </TextComponent>
      </Box>
      <Box row center gap={1}>
        <Chip
          variant="ghost"
          size="sm"
          icon={<Icon name={item.track.liked ? 'heart' : 'heart'} size={16} color={item.track.liked ? 'primary' : 'muted'} fill={item.track.liked ? 'primary' : 'transparent'} />}
          onPress={onFavoritePress}
        />
        <Chip
          variant="ghost"
          size="sm"
          icon={<Icon name="drag" size={18} color="muted" />}
          onPress={onDragPress}
        />
      </Box>
    </Box>
  );
};

const styles = {
  row: {
    minHeight: 54,
  },
};