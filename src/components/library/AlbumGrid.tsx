import React from 'react';
import { Box, TextComponent, AlbumArt, Chip, Icon, IconButton } from '../ui';
import { Album } from '../../types/music';

interface AlbumGridProps {
  albums: Album[];
  columns?: number;
  onPress?: (album: Album) => void;
}

export const AlbumGrid = ({ albums, columns = 2, onPress }: AlbumGridProps) => {
  const itemWidth = (390 - 18 * 2 - 8 * (columns - 1)) / columns;

  return (
    <Box gap={8} style={styles.container}>
      {albums.map((album, index) => (
        <Pressable
          key={album.id}
          onPress={() => onPress?.(album)}
          style={({ pressed }) => ({
            width: itemWidth,
            opacity: pressed ? 0.8 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          })}
        >
          <Box style={styles.item}>
            <AlbumArt source={album.artwork} size="xl" borderRadius="md" style={styles.artwork} />
            <Box px={2} pt={2} pb={1} gap={1}>
              <TextComponent variant="titleSmall" numberOfLines={1}>{album.title}</TextComponent>
              <TextComponent variant="bodySmall" color="muted" numberOfLines={1}>{album.artist}</TextComponent>
            </Box>
          </Box>
        </Pressable>
      ))}
    </Box>
  );
};

const styles = {
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  item: {
    backgroundColor: '#16161d',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#24242a',
    overflow: 'hidden',
  },
  artwork: {
    width: '100%',
    aspectRatio: 1,
  },
};