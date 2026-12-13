import React, { useState, useMemo, useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Box, TextComponent, Input, Chip, AlbumArt, Eyebrow, HeadlineSmall, BodySmall, BodyMedium, Icon, IconButton } from '../components/ui';
import { useLibrary, useTracks, useAlbums, useArtists, usePlaylists } from '../hooks/useStores';
import { moodCategories } from '../utils/mockData';

export const SearchScreen = () => {
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const { search } = useLibrary();
  const tracks = useTracks();
  const albums = useAlbums();
  const artists = useArtists();
  const playlists = usePlaylists();

  const results = useMemo(() => {
    if (!query.trim()) return { tracks: [], albums: [], artists: [], playlists: [] };
    return search(query);
  }, [query, search]);

  const hasResults = results.tracks.length > 0 || results.albums.length > 0 || results.artists.length > 0 || results.playlists.length > 0;

  const handleSearch = (text: string) => {
    setQuery(text);
  };

  const handleRecentPress = (term: string) => {
    setQuery(term);
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
  };

  const addToRecent = (term: string) => {
    setRecentSearches((prev) => [term, ...prev.filter((t) => t !== term)].slice(0, 5));
  };

  useEffect(() => {
    if (query && query.length > 1) {
      addToRecent(query);
    }
  }, [query]);

  if (!query) {
    return (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Box px={4} py={6} center gap={4} style={styles.emptyState}>
          <Icon name="search" size={48} color="muted" />
          <HeadlineSmall textAlign="center">¿Qué quieres{'\n'}escuchar?</HeadlineSmall>
        </Box>

        <Box px={4} py={2} style={styles.searchField}>
          <Icon name="search" size={19} color="muted" />
          <Input
            placeholder="Canciones, artistas, álbumes"
            value={query}
            onChangeText={handleSearch}
            clearable
            leftIcon={<Icon name="search" size={19} color="muted" />}
          />
        </Box>

        {recentSearches.length > 0 && (
          <Box px={4} py={2} gap={2} style={styles.recentSearches}>
            <Box row justifyContent="space-between">
              <Eyebrow>BÚSQUEDAS RECIENTES</Eyebrow>
              <Box row center gap={1} onPress={handleClearRecent}>
                <BodySmall color="muted">Borrar todo</BodySmall>
                <Icon name="x" size={12} color="muted" />
              </Box>
            </Box>
            <Box gap={1}>
              {recentSearches.map((term) => (
                <Box key={term} row justifyContent="space-between" px={3} py={2} bg="surface" borderRadius="md" onPress={() => handleRecentPress(term)}>
                  <Box row center gap={2}>
                    <Icon name="clock" size={16} color="muted" />
                    <BodyMedium>{term}</BodyMedium>
                  </Box>
                  <Icon name="chevron-right" size={16} color="muted" />
                </Box>
              ))}
            </Box>
          </Box>
        )}

        <Box px={4} py={4} gap={3}>
          <Eyebrow>EXPLORA POR ESTADO DE ÁNIMO</Eyebrow>
          <Box gap={2} style={styles.moodGrid}>
            {moodCategories.slice(1).map((mood) => (
              <Box
                key={mood}
                style={styles.moodTile}
                onPress={() => handleSearch(mood)}
              >
                <Box flex={1}>
                  <TextComponent variant="titleMedium" color="white">{mood}</TextComponent>
                </Box>
                <Icon name="chevron-down" size={16} color="primary" />
              </Box>
            ))}
          </Box>
        </Box>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Box px={4} py={2} style={styles.searchField}>
        <Icon name="search" size={19} color="muted" />
        <Input
          placeholder="Canciones, artistas, álbumes"
          value={query}
          onChangeText={handleSearch}
          clearable
        />
      </Box>

      {hasResults ? (
        <>
          {results.tracks.length > 0 && (
            <Box px={4} py={2} gap={2}>
              <Box row justifyContent="space-between">
                <Eyebrow>CANCIONES</Eyebrow>
                <BodySmall color="muted">{results.tracks.length} resultados</BodySmall>
              </Box>
              {results.tracks.slice(0, 5).map((track) => (
                <Box key={track.id} row center gap={3} py={2} style={styles.resultRow}>
                  <AlbumArt source={track.artwork} size={46} borderRadius="md" />
                  <Box flex={1} minWidth={0}>
                    <TextComponent variant="titleMedium" numberOfLines={1}>{track.title}</TextComponent>
                    <BodySmall color="muted" numberOfLines={1}>{track.artist} · {track.album}</BodySmall>
                  </Box>
                </Box>
              ))}
            </Box>
          )}

          {results.artists.length > 0 && (
            <Box px={4} py={2} gap={2}>
              <Box row justifyContent="space-between">
                <Eyebrow>ARTISTAS</Eyebrow>
                <BodySmall color="muted">{results.artists.length} resultados</BodySmall>
              </Box>
              {results.artists.slice(0, 5).map((artist) => (
                <Box key={artist.id} row center gap={3} py={2} style={styles.resultRow}>
                  <AlbumArt source={artist.artwork} size={46} borderRadius="full" />
                  <Box flex={1} minWidth={0}>
                    <TextComponent variant="titleMedium" numberOfLines={1}>{artist.name}</TextComponent>
                    <BodySmall color="muted" numberOfLines={1}>{artist.albumCount} álbumes · {artist.trackCount} canciones</BodySmall>
                  </Box>
                </Box>
              ))}
            </Box>
          )}

          {results.albums.length > 0 && (
            <Box px={4} py={2} gap={2}>
              <Box row justifyContent="space-between">
                <Eyebrow>ÁLBUMES</Eyebrow>
                <BodySmall color="muted">{results.albums.length} resultados</BodySmall>
              </Box>
              {results.albums.slice(0, 5).map((album) => (
                <Box key={album.id} row center gap={3} py={2} style={styles.resultRow}>
                  <AlbumArt source={album.artwork} size={46} borderRadius="md" />
                  <Box flex={1} minWidth={0}>
                    <TextComponent variant="titleMedium" numberOfLines={1}>{album.title}</TextComponent>
                    <BodySmall color="muted" numberOfLines={1}>{album.artist} · {album.trackCount} canciones</BodySmall>
                  </Box>
                </Box>
              ))}
            </Box>
          )}

          {results.playlists.length > 0 && (
            <Box px={4} py={2} gap={2}>
              <Box row justifyContent="space-between">
                <Eyebrow>LISTAS DE REPRODUCCIÓN</Eyebrow>
                <BodySmall color="muted">{results.playlists.length} resultados</BodySmall>
              </Box>
              {results.playlists.slice(0, 5).map((playlist) => (
                <Box key={playlist.id} row center gap={3} py={2} style={styles.resultRow}>
                  <AlbumArt source={playlist.artwork} size={46} borderRadius="md" />
                  <Box flex={1} minWidth={0}>
                    <TextComponent variant="titleMedium" numberOfLines={1}>{playlist.name}</TextComponent>
                    <BodySmall color="muted" numberOfLines={1}>{playlist.trackCount} canciones · {playlist.description}</BodySmall>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </>
      ) : (
        <Box center px={4} py={12} gap={4} style={styles.noResults}>
          <Icon name="search" size={48} color="muted" />
          <HeadlineSmall textAlign="center">No se encontraron resultados</HeadlineSmall>
          <BodySmall color="muted" textAlign="center">Prueba con otros términos de búsqueda</BodySmall>
        </Box>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: 8,
    paddingBottom: 100,
    gap: 4,
  },
  emptyState: {
    marginTop: 40,
  },
  searchField: {
    marginHorizontal: 4,
  },
  recentSearches: {
    paddingBottom: 8,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodTile: {
    width: '48%',
    height: 105,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#24242a',
    borderRadius: 14,
    backgroundColor: '#16161d',
  },
  resultRow: {
    minHeight: 56,
  },
  noResults: {
    marginTop: 60,
  },
});