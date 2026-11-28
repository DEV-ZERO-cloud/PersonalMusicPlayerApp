import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Slider } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlayer } from '../../frontend/hooks/usePlayer';
import { useQueue } from '../../frontend/hooks/useQueue';

export default function NowPlayingScreen() {
  const {
    state,
    play,
    pause,
    stop,
    seek,
    setVolume,
    setMuted,
    playNext,
    playPrevious,
    togglePlayPause,
    isPlaying,
    isPaused,
  } = usePlayer();

  const { state: queueState } = useQueue();
  const [volume, setVolumeState] = useState(1);
  const [showQueue, setShowQueue] = useState(false);

  useEffect(() => {
    setVolumeState(state.volume);
  }, [state.volume]);

  const handleSeek = (value: number) => {
    seek(value);
  };

  const handleVolumeChange = (value: number) => {
    setVolumeState(value);
    setVolume(value);
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!state.currentTrackId) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="musical-note-outline" size={80} color="#8d90a1" />
        <Text style={styles.emptyText}>Nothing Playing</Text>
        <Text style={styles.emptySubtext}>Select a track to start listening</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setShowQueue(true)}>
          <Ionicons name="chevron-down" size={28} color="#e2e1ee" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={28} color="#e2e1ee" />
        </TouchableOpacity>
      </View>

      <View style={styles.artworkContainer}>
        <Image
          source={{ uri: 'https://via.placeholder.com/320' }}
          style={styles.artwork}
          resizeMode="cover"
        />
        <View style={styles.qualityBadge}>
          <Ionicons name="musical-note" size={14} color="#b5c4ff" />
          <Text style={styles.qualityText}>LOSSLESS</Text>
        </View>
      </View>

      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle}>Track Title</Text>
        <Text style={styles.trackArtist}>Artist Name</Text>
      </View>

      <View style={styles.scrubberContainer}>
        <Text style={styles.timeText}>{formatTime(state.position)}</Text>
        <Slider
          style={styles.scrubber}
          minimumValue={0}
          maximumValue={state.duration}
          value={state.position}
          onValueChange={handleSeek}
          minimumTrackTintColor="#b5c4ff"
          maximumTrackTintColor="#2a2a35"
          thumbTintColor="#e2e1ee"
        />
        <Text style={styles.timeText}>{'-' + formatTime(state.duration - state.position)}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={() => {}}>
          <Ionicons name="shuffle" size={26} color="#8d90a1" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={playPrevious}>
          <Ionicons name="skip-back" size={32} color="#e2e1ee" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.playButton} onPress={togglePlayPause}>
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={40} color="#11131b" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={playNext}>
          <Ionicons name="skip-forward" size={32} color="#e2e1ee" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={() => {}}>
          <Ionicons name="repeat" size={26} color="#8d90a1" />
        </TouchableOpacity>
      </View>

      <View style={styles.bottomControls}>
        <TouchableOpacity style={styles.bottomButton}>
          <Ionicons name="headphone" size={20} color="#b5c4ff" />
          <Text style={styles.bottomButtonLabel}>AirPods Pro</Text>
        </TouchableOpacity>
        <View style={styles.bottomSpacer} />
        <TouchableOpacity style={styles.bottomButton}>
          <Ionicons name="list" size={20} color="#e2e1ee" />
          <Text style={styles.bottomButtonLabel}>Queue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#11131b',
    paddingHorizontal: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 24,
    fontWeight: '700',
    color: '#e2e1ee',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#8d90a1',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e2e1ee',
  },
  artworkContainer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 24,
    position: 'relative',
  },
  artwork: {
    width: 280,
    height: 280,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  qualityBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17, 19, 27, 0.9)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qualityText: {
    marginLeft: 4,
    fontSize: 10,
    fontWeight: '700',
    color: '#b5c4ff',
    letterSpacing: 0.5,
  },
  trackInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  trackTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#e2e1ee',
    textAlign: 'center',
  },
  trackArtist: {
    marginTop: 4,
    fontSize: 16,
    color: '#8d90a1',
  },
  scrubberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8d90a1',
    fontFamily: 'monospace',
    width: 48,
  },
  scrubber: {
    flex: 1,
    height: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  controlButton: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#b5c4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
    shadowColor: '#b5c4ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 4,
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  bottomButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bottomButtonLabel: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
    color: '#e2e1ee',
  },
  bottomSpacer: {
    width: 72,
  },
});