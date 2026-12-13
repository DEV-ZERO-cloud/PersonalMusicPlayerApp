import React from 'react';
import { Box, TextComponent, AlbumArt, IconButton, Icon, Chip } from '../ui';
import { Track } from '../../types/music';

interface TrackRowProps {
  track: Track;
  index?: number;
  isPlaying?: boolean;
  onPress?: () => void;
  showTrackNumber?: boolean;
  showArtist?: boolean;
  showAlbum?: boolean;
  showDuration?: boolean;
  showFavorite?: boolean;
  showMenu?: boolean;
}

export const TrackRow = ({
  track,
  index,
  isPlaying = false,
  onPress,
  showTrackNumber = true,
  showArtist = true,
  showAlbum = false,
  showDuration = false,
  showFavorite = true,
  showMenu = false,
}: TrackRowProps) => {
  return (
    <Box
      row
      center
      gap={3}
      py={2}
      onPress={onPress}
      style={styles.row}
    >
      {showTrackNumber && (
        <Box width={showTrackNumber ? 22 : 0} center>
          <TextComponent
            variant="labelSmall"
            color={isPlaying ? 'primary' : 'muted'}
            style={{ textAlign: 'center', fontSize: 10 }}
          >
            {isPlaying ? '♪' : index !== undefined ? String(index + 1).padStart(2, '0') : ''}
          </TextComponent>
        </Box>
      )}
      <AlbumArt source={track.artwork} size={42} borderRadius="md" />
      <Box flex={1} minWidth={0} ml={2}>
        <TextComponent
          variant="titleSmall"
          numberOfLines={1}
          color={isPlaying ? 'primary' : 'white'}
        >
          {track.title}
        </TextComponent>
        {showArtist && (
          <TextComponent variant="bodySmall" color="muted" numberOfLines={1}>
            {track.artist}{showAlbum ? ` · ${track.album}` : ''}
          </TextComponent>
        )}
      </Box>
      {showDuration && (
        <TextComponent variant="bodySmall" color="muted" style={{ marginRight: 8 }}>
          {track.duration ? `${Math.floor(track.duration / 60)}:${String(track.duration % 60).padStart(2, '0')}` : ''}
        </TextComponent>
      )}
      {showFavorite && (
        <Chip
          variant="ghost"
          size="sm"
          icon={<Icon name={track.liked ? 'heart' : 'heart'} size={16} color={track.liked ? 'primary' : 'muted'} fill={track.liked ? 'primary' : 'transparent'} />}
          onPress={() => {}}
        />
      )}
      {showMenu && (
        <IconButton
          icon={<Icon name="more-vertical" size={20} color="muted" />}
          variant="ghost"
          size="sm"
          onPress={() => {}}
        />
      )}
    </Box>
  );
};

const styles = {
  row: {
    minHeight: 54,
  },
};