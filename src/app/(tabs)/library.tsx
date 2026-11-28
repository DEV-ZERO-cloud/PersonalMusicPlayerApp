import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLibrary } from '../../frontend/hooks/useLibrary';

export default function LibraryScreen() {
  const { getPlaylists, getTracks, getArtists, getAlbums } = useLibrary();
  const [selectedFilter, setSelectedFilter] = useState<'playlists' | 'artists' | 'albums' | 'tracks'>('playlists');
  const [searchQuery, setSearchQuery] = useState('');
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [p, a, al, t] = await Promise.all([
          getPlaylists(),
          getArtists(),
          getAlbums(),
          getTracks(),
        ]);
        setPlaylists(p.items);
        setArtists(a.items);
        setAlbums(al.items);
        setTracks(t.items);
      } catch (error) {
        console.error('Failed to load library:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [getPlaylists, getArtists, getAlbums, getTracks]);

  const filteredPlaylists = playlists.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredArtists = artists.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredAlbums = albums.filter((al) =>
    al.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredTracks = tracks.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filters = [
    { id: 'playlists', label: 'Playlists', icon: 'musical-notes' },
    { id: 'artists', label: 'Artists', icon: 'person' },
    { id: 'albums', label: 'Albums', icon: 'albums' },
    { id: 'tracks', label: 'Tracks', icon: 'musical-note' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
      </View>

      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Find in Library"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#8d90a1"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterChip,
              selectedFilter === filter.id && styles.filterChipActive,
            ]}
            onPress={() => setSelectedFilter(filter.id as any)}
          >
            <Ionicons name={filter.icon} size={18} color={selectedFilter === filter.id ? '#11131b' : '#e2e1ee'} />
            <Text style={[
              styles.filterChipText,
              selectedFilter === filter.id && styles.filterChipTextActive,
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loading}>Loading...</Text>
        </View>
      ) : selectedFilter === 'playlists' ? (
        <FlatList
          data={filteredPlaylists}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item}>
              <View style={styles.itemArtwork}>
                <Ionicons name="musical-notes" size={32} color="#b5c4ff" />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{item.name}</Text>
                <Text style={styles.itemSubtitle}>
                  {item.trackCount} tracks {item.isPublic ? '• Public' : '• Private'}
                </Text>
              </View>
              <Ionicons name="ellipsis-vertical" size={24} color="#8d90a1" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="musical-notes-outline" size={48} color="#8d90a1" />
              <Text style={styles.emptyText}>No playlists yet</Text>
              <Text style={styles.emptySubtext}>Create your first playlist</Text>
            </View>
          }
        />
      ) : selectedFilter === 'artists' ? (
        <FlatList
          data={filteredArtists}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item}>
              <View style={styles.itemArtwork}>
                <Ionicons name="person" size={32} color="#b5c4ff" />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{item.name}</Text>
                <Text style={styles.itemSubtitle}>
                  {item.trackCount} tracks • {item.albumCount} albums
                </Text>
              </View>
              <Ionicons name="ellipsis-vertical" size={24} color="#8d90a1" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="person-outline" size={48} color="#8d90a1" />
              <Text style={styles.emptyText}>No artists found</Text>
            </View>
          }
        />
      ) : selectedFilter === 'albums' ? (
        <FlatList
          data={filteredAlbums}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item}>
              <View style={styles.itemArtwork}>
                <Ionicons name="albums" size={32} color="#b5c4ff" />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>
                  {item.artistName} • {item.totalTracks} tracks
                </Text>
              </View>
              <Ionicons name="ellipsis-vertical" size={24} color="#8d90a1" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="albums-outline" size={48} color="#8d90a1" />
              <Text style={styles.emptyText}>No albums found</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredTracks}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item}>
              <View style={styles.itemArtwork}>
                <Ionicons name="musical-note" size={32} color="#b5c4ff" />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>
                  {item.artists?.[0]?.name ?? 'Unknown Artist'}
                </Text>
              </View>
              <Ionicons name="ellipsis-vertical" size={24} color="#8d90a1" />
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="musical-note-outline" size={48} color="#8d90a1" />
              <Text style={styles.emptyText}>No tracks found</Text>
            </View>
          }
        />
      )}

      <View style={styles.fab}>
        <TouchableOpacity style={styles.fabButton}>
          <Ionicons name="add" size={24} color="#11131b" />
          <Text style={styles.fabText}>New Playlist</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#11131b',
  },
  header: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#e2e1ee',
    letterSpacing: -0.5,
  },
  searchBarContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchBar: {
    backgroundColor: '#1d1f28',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#e2e1ee',
    borderWidth: 1,
    borderColor: '#2a2a35',
  },
  filterScroll: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1d1f28',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#2a2a35',
  },
  filterChipActive: {
    backgroundColor: '#e2e1ee',
    borderColor: '#e2e1ee',
  },
  filterChipText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e1ee',
  },
  filterChipTextActive: {
    color: '#11131b',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a35',
  },
  itemArtwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#1d1f28',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e1ee',
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 13,
    color: '#8d90a1',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#e2e1ee',
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 14,
    color: '#8d90a1',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 16,
  },
  fabButton: {
    flexDirection: 'row',
    alignItems: 'center,
    backgroundColor: '#b5c4ff',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  fabText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#11131b',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loading: {
    color: '#8d90a1',
  },
});