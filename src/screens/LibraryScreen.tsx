import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Box, TextComponent, IconButton, Chip, AlbumArt, Eyebrow, HeadlineSmall, BodySmall, BodyMedium, Icon, PrimaryButton } from '../components/ui';
import { useTracks, useAlbums, useArtists, usePlaylists, useFavorites, useRecentlyPlayed, useLibrary } from '../hooks/useStores';
import { mockTracks, mockAlbums, mockArtists, mockPlaylists } from '../utils/mockData';
import { formatTime, formatPlayCount } from '../utils/format';

const librarySections = [
  { id: 'favorites', title: 'Tus favoritos', icon: 'heart', count: 5 },
  { id: 'recent', title: 'Escuchado hace poco', icon: 'clock', count: 10 },
  { id: 'albums', title: 'Álbumes guardados', icon: 'album', count: 8 },
  { id: 'playlists', title: 'Listas de reproducción', icon: 'list-music', count: 4 },
  { id: 'artists', title: 'Artistas', icon: 'user', count: 12 },
];

const filterOptions = ['Recientes', 'A-Z', 'Artista', 'Álbum', 'Género'];

export const LibraryScreen = () => {
  const tracks = useTracks();
  const albums = useAlbums();
  const artists = useArtists();
  const playlists = usePlaylists();
  const favorites = useFavorites();
  const recentlyPlayed = useRecentlyPlayed();
  const { isFavorite, toggleFavorite } = useLibrary();
  const [selectedFilter, setSelectedFilter] = useState('Recientes');
  const [expandedSections, setExpandedSections] = useState<string[]>(['favorites', 'recent']);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]);
  };

  const getSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case 'favorites':
        return tracks.filter((t) => favorites.includes(t.id)).slice(0, 5);
      case 'recent':
        return recentlyPlayed.map((id) => tracks.find((t) => t.id === id)).filter(Boolean) as typeof tracks;
      case 'albums':
        return albums.slice(0, 5);
      case 'playlists':
        return playlists.slice(0, 5);
      case 'artists':
        return artists.slice(0, 5);
      default:
        return [];
    }
  };

  const getSectionCount = (sectionId: string) => {
    switch (sectionId) {
      case 'favorites': return favorites.length;
      case 'recent': return recentlyPlayed.length;
      case 'albums': return albums.length;
      case 'playlists': return playlists.length;
      case 'artists': return artists.length;
      default: return 0;
    }
  };

  const renderSectionItem = (sectionId: string, item: any, index: number) => {
    const isAlbum = sectionId === 'albums';
    const isArtist = sectionId === 'artists';
    const isPlaylist = sectionId === 'playlists';

    if (isAlbum) {
      return (
        <Box key={item.id} row center gap={3} py={2} style={styles.sectionItem}>
          <AlbumArt source={item.artwork} size={46} borderRadius="md" />
          <Box flex={1} minWidth={0} ml={2}>
            <TextComponent variant="titleSmall" numberOfLines={1}>{item.title}</TextComponent>
            <BodySmall color="muted" numberOfLines={1}>{item.artist} · {item.trackCount} canciones</BodySmall>
          </Box>
          <IconButton icon={<Icon name="chevron-right" size={18} color="muted" />} variant="ghost" size="sm" onPress={() => {}} />
        </Box>
      );
    }

    if (isArtist) {
      return (
        <Box key={item.id} row center gap={3} py={2} style={styles.sectionItem}>
          <AlbumArt source={item.artwork} size={46} borderRadius="full" />
          <Box flex={1} minWidth={0} ml={2}>
            <TextComponent variant="titleSmall" numberOfLines={1}>{item.name}</TextComponent>
            <BodySmall color="muted" numberOfLines={1}>{item.albumCount} álbumes · {item.trackCount} canciones</BodySmall>
          </Box>
          <IconButton icon={<Icon name="chevron-right" size={18} color="muted" />} variant="ghost" size="sm" onPress={() => {}} />
        </Box>
      );
    }

    if (isPlaylist) {
      return (
        <Box key={item.id} row center gap={3} py={2} style={styles.sectionItem}>
          <AlbumArt source={item.artwork} size={46} borderRadius="md" />
          <Box flex={1} minWidth={0} ml={2}>
            <TextComponent variant="titleSmall" numberOfLines={1}>{item.name}</TextComponent>
            <BodySmall color="muted" numberOfLines={1}>{item.trackCount} canciones · {formatTime(item.duration)}</BodySmall>
          </Box>
          <IconButton icon={<Icon name="chevron-right" size={18} color="muted" />} variant="ghost" size="sm" onPress={() => {}} />
        </Box>
      );
    }

    return (
      <Box key={item.id} row center gap={3} py={2} style={styles.sectionItem}>
        <AlbumArt source={item.artwork} size={46} borderRadius="md" />
        <Box flex={1} minWidth={0} ml={2}>
          <TextComponent variant="titleSmall" numberOfLines={1}>{item.title}</TextComponent>
          <BodySmall color="muted" numberOfLines={1}>{item.artist} · {item.album}</BodySmall>
        </Box>
        <Box row center gap={1}>
          <Box p={2} bg="surface" borderRadius="full" center onPress={() => toggleFavorite(item.id)}>
            <Icon name={isFavorite(item.id) ? 'heart' : 'heart'} size={18} color={isFavorite(item.id) ? 'primary' : 'muted'} fill={isFavorite(item.id) ? 'primary' : 'transparent'} />
          </Box>
          <IconButton icon={<Icon name="chevron-right" size={18} color="muted" />} variant="ghost" size="sm" onPress={() => {}} />
        </Box>
      </Box>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Box px={4} py={4} gap={3}>
        <Box>
          <Eyebrow>TODO LO QUE TE GUSTA</Eyebrow>
          <HeadlineSmall mt={1}>Tu biblioteca.</HeadlineSmall>
        </Box>

        <Box row center gap={2} style={styles.filterRow}>
          <Box p={2} bg="surface" borderRadius="full" center>
            <Icon name="sliders" size={17} color="white" />
          </Box>
          <BodyMedium color="white">{selectedFilter}</BodyMedium>
          <Icon name="chevron-down" size={16} color="white" />
        </Box>
      </Box>

      {librarySections.map((section) => {
        const content = getSectionContent(section.id);
        const count = getSectionCount(section.id);
        const expanded = expandedSections.includes(section.id);
        const displayContent = expanded ? content : content.slice(0, 3);

        return (
          <Box key={section.id} px={4} py={2} style={styles.section}>
            <Box row justifyContent="space-between" onPress={() => toggleSection(section.id)}>
              <Box row center gap={3}>
                <Box width={43} height={43} borderRadius={11} bg="surface" borderWidth={1} borderColor="border" center>
                  <Icon name={section.icon as any} size={18} color="primary" />
                </Box>
                <Box gap={1}>
                  <TextComponent variant="titleMedium">{section.title}</TextComponent>
                  <BodySmall color="muted">{count} {section.title === 'Tus favoritos' ? 'canciones' : 'elementos'}</BodySmall>
                </Box>
              </Box>
              <Icon name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color="muted" />
            </Box>

            {displayContent.length > 0 ? (
              <Box gap={1} mt={2} style={styles.sectionContent}>
                {displayContent.map((item, index) => renderSectionItem(section.id, item, index))}
                {!expanded && count > 3 && (
                  <Box center py={2} onPress={() => toggleSection(section.id)}>
                    <BodySmall color="primary">Ver {count - 3} más</BodySmall>
                  </Box>
                )}
              </Box>
            ) : (
              <Box center py={6} style={styles.emptySection}>
                <Icon name={section.icon as any} size={28} color="muted" />
                <BodySmall color="muted" mt={2} textAlign="center">
                  No hay {section.title.toLowerCase()} todavía
                </BodySmall>
              </Box>
            )}
          </Box>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 8,
    paddingBottom: 100,
    gap: 2,
  },
  filterRow: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#24242a',
    borderRadius: 9999,
    backgroundColor: '#16161d',
  },
  section: {
    borderBottomWidth: 1,
    borderBottomColor: '#24242a',
  },
  sectionItem: {
    minHeight: 56,
  },
  sectionContent: {
    paddingTop: 8,
  },
  emptySection: {
    paddingVertical: 16,
    gap: 8,
  },
});