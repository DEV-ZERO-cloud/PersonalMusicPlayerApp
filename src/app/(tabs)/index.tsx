import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { useLibrary } from '../../frontend/hooks/useLibrary';
import { usePlayer } from '../../frontend/hooks/usePlayer';

export default function HomeScreen() {
  const { getRecentTracks, getFavorites } = useLibrary();
  const { state: playerState, play } = usePlayer();
  const [recentTracks, setRecentTracks] = React.useState<any[]>([]);
  const [favorites, setFavorites] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [recent, favs] = await Promise.all([
          getRecentTracks(20),
          getFavorites({ limit: 10 }),
        ]);
        setRecentTracks(recent.items);
        setFavorites(favs.items);
      } catch (error) {
        console.error('Failed to load home data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [getRecentTracks, getFavorites]);

  if (loading) {
    return <View style={styles.container}><Text style={styles.loading}>Loading...</Text></View>;
  }

  const handlePlayTrack = (track: any) => {
    play(track.id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Resonance</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Jump Back In</Text>
        </View>
        <FlatList
          data={recentTracks.slice(0, 8)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.trackCard} onPress={() => handlePlayTrack(item)}>
              {item.artwork && (
                <Image source={{ uri: item.artwork }} style={styles.artwork} />
              )}
              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle}>{item.title}</Text>
                <Text style={styles.trackArtist}>{item.artists?.[0]?.name ?? 'Unknown Artist'}</Text>
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Favorites</Text>
        </View>
        <FlatList
          data={favorites}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.trackCard} onPress={() => handlePlayTrack(item)}>
              {item.artwork && (
                <Image source={{ uri: item.artwork }} style={styles.artwork} />
              )}
              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle}>{item.title}</Text>
                <Text style={styles.trackArtist}>{item.artists?.[0]?.name ?? 'Unknown Artist'}</Text>
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>

      {playerState.currentTrackId && (
        <View style={styles.miniPlayer}>
          <Text style={styles.miniPlayerText}>Now Playing: {playerState.currentTrackId}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#11131b',
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#e2e1ee',
    letterSpacing: -0.5,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#e2e1ee',
  },
  trackCard: {
    width: 140,
    marginRight: 12,
  },
  artwork: {
    width: 140,
    height: 140,
    borderRadius: 8,
    marginBottom: 8,
  },
  trackInfo: {
    width: 140,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e1ee',
    marginBottom: 2,
  },
  trackArtist: {
    fontSize: 12,
    color: '#8d90a1',
  },
  listContent: {
    paddingBottom: 8,
  },
  miniPlayer: {
    position: 'absolute',
    bottom: 90,
    left: 16,
    right: 16,
    backgroundColor: '#1d1f28',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2a2a35',
  },
  miniPlayerText: {
    color: '#e2e1ee',
    fontSize: 14,
  },
  loading: {
    textAlign: 'center',
    color: '#8d90a1',
    marginTop: 40,
  },
});