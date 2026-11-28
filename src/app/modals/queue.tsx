import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueue } from '../../frontend/hooks/useQueue';

export default function QueueModal() {
  const { state, removeTrack, clearQueue, setCurrentIndex, moveItem, playNext, playPrevious } = useQueue();
  const [selectedTab, setSelectedTab] = React.useState<'upnext' | 'autoplay' | 'history'>('upnext');

  const currentTrack = state.currentTrack;
  const upcomingTracks = state.upcomingTracks;
  const historyTracks = state.historyTracks;

  const handleMove = (fromIndex: number, toIndex: number) => {
    moveItem(fromIndex, toIndex);
  };

  return (
    <View style={styles.container}>
      <View style={styles.handle} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setSelectedTab('upnext')}>
          <Text style={[styles.tab, selectedTab === 'upnext' && styles.tabActive]}>
            Up Next ({upcomingTracks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setSelectedTab('autoplay')}>
          <Text style={[styles.tab, selectedTab === 'autoplay' && styles.tabActive]}>
            Autoplay
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setSelectedTab('history')}>
          <Text style={[styles.tab, selectedTab === 'history' && styles.tabActive]}>
            History
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {selectedTab === 'upnext' && currentTrack && (
          <View style={styles.currentTrack}>
            <View style={styles.currentTrackBadge}>
              <View style={styles.playingIndicator} />
              <Text style={styles.currentTrackLabel}>Now Playing</Text>
            </View>
            <TouchableOpacity style={styles.trackRow} onPress={() => {}}>
              <Image source={{ uri: currentTrack.artwork ?? '' }} style={styles.trackArtwork} />
              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle}>{currentTrack.title}</Text>
                <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
              </View>
              <TouchableOpacity style={styles.playButton} onPress={() => {}}>
                <Ionicons name="pause" size={24} color="#11131b" />
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        )}

        {selectedTab === 'upnext' && upcomingTracks.length > 0 && (
          <FlatList
            data={upcomingTracks}
            renderItem={({ item, index }) => (
              <TouchableOpacity style={styles.trackRow} onPress={() => setCurrentIndex(state.currentIndex + 1 + index)}>
                <View style={styles.trackNumberContainer}>
                  <Text style={styles.trackNumber}>{state.currentIndex + 2 + index}</Text>
                  <TouchableOpacity style={styles.dragHandle} onPress={() => {}}>
                    <Ionicons name="reorder-two" size={20} color="#8d90a1" />
                  </TouchableOpacity>
                </View>
                <Image source={{ uri: item.artwork ?? '' }} style={styles.trackArtwork} />
                <View style={styles.trackInfo}>
                  <Text style={styles.trackTitle}>{item.title}</Text>
                  <Text style={styles.trackArtist}>{item.artist}</Text>
                </View>
                <TouchableOpacity style={styles.favoriteButton} onPress={() => {}}>
                  <Ionicons name="heart-outline" size={22} color="#8d90a1" />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.trackId}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="musical-notes-outline" size={48} color="#8d90a1" />
                <Text style={styles.emptyText}>Queue is empty</Text>
              </View>
            }
          />
        )}

        {selectedTab === 'autoplay' && (
          <View style={styles.emptyState}>
            <Ionicons name="shuffle-outline" size={48} color="#8d90a1" />
            <Text style={styles.emptyText}>Autoplay recommendations</Text>
            <Text style={styles.emptySubtext}>Will appear when queue ends</Text>
          </View>
        )}

        {selectedTab === 'history' && historyTracks.length > 0 && (
          <FlatList
            data={historyTracks}
            renderItem={({ item, index }) => (
              <TouchableOpacity style={styles.trackRow} onPress={() => setCurrentIndex(state.currentIndex - 1 - index)}>
                <Text style={styles.trackNumber}>{historyTracks.length - index}</Text>
                <Image source={{ uri: item.artwork ?? '' }} style={styles.trackArtwork} />
                <View style={styles.trackInfo}>
                  <Text style={styles.trackTitle}>{item.title}</Text>
                  <Text style={styles.trackArtist}>{item.artist}</Text>
                </View>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.trackId}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="time-outline" size={48} color="#8d90a1" />
                <Text style={styles.emptyText}>No history</Text>
              </View>
            }
          />
        )}
      </View>

      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.bottomButton}>
          <Ionicons name="add" size={20} color="#e2e1ee" />
          <Text style={styles.bottomButtonText}>Add Audio File</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.bottomButton, styles.bottomButtonPrimary]}>
          <Ionicons name="shuffle" size={20} color="#11131b" />
          <Text style={[styles.bottomButtonText, styles.bottomButtonTextPrimary]}>Shuffle Queue</Text>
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
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#33343e',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a35',
  },
  tab: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8d90a1',
    paddingVertical: 8,
  },
  tabActive: {
    color: '#b5c4ff',
    borderBottomWidth: 2,
    borderBottomColor: '#b5c4ff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  currentTrack: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#1d1f28',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a35',
  },
  currentTrackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  playingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#b5c4ff',
    marginRight: 8,
  },
  currentTrackLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#b5c4ff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  trackNumberContainer: {
    width: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8d90a1',
  },
  dragHandle: {
    padding: 4,
  },
  trackArtwork: {
    width: 48,
    height: 48,
    borderRadius: 6,
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e2e1ee',
    marginBottom: 2,
  },
  trackArtist: {
    fontSize: 13,
    color: '#8d90a1',
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#b5c4ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButton: {
    padding: 4,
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
  bottomActions: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2a2a35',
  },
  bottomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    backgroundColor: '#1d1f28',
    borderRadius: 24,
    paddingVertical: 14,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#2a2a35',
  },
  bottomButtonPrimary: {
    backgroundColor: '#b5c4ff',
    borderColor: '#b5c4ff',
  },
  bottomButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#e2e1ee',
  },
  bottomButtonTextPrimary: {
    color: '#11131b',
  },
});