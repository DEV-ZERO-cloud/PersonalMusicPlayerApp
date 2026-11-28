import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSearch } from '../../frontend/hooks/useSearch';

export default function SearchScreen() {
  const { query, setQuery, results, loading, recentSearches, removeRecentSearch } = useSearch();

  const handleRecentPress = (search: string) => {
    setQuery(search);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Artists, songs, podcasts, or genres"
          value={query}
          onChangeText={setQuery}
          placeholderTextColor="#8d90a1"
          autoFocus
        />
      </View>

      {recentSearches.length > 0 && (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Recent Searches</Text>
            <Text style={styles.clearButton} onPress={() => {}}>Clear All</Text>
          </View>
          <FlatList
            data={recentSearches}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.recentItem} onPress={() => handleRecentPress(item)}>
                <Text style={styles.recentText}>{item}</Text>
                <TouchableOpacity onPress={(e) => { e.stopPropagation(); removeRecentSearch(item); }}>
                  <Text style={styles.dismissText}>✕</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item}
          />
        </View>
      )}

      {query && (
        <View style={styles.resultsSection}>
          {loading && <ActivityIndicator style={styles.loading} color="#b5c4ff" size="large" />}

          {!loading && results.tracks.length > 0 && (
            <View style={styles.resultGroup}>
              <Text style={styles.resultTitle}>Songs</Text>
              <FlatList
                data={results.tracks.slice(0, 10)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.resultItem}>
                    <Text style={styles.resultTitleText}>{item.title}</Text>
                    <Text style={styles.resultSubtitle}>{item.artists?.[0]?.name ?? 'Unknown Artist'}</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
              />
            </View>
          )}

          {!loading && results.artists.length > 0 && (
            <View style={styles.resultGroup}>
              <Text style={styles.resultTitle}>Artists</Text>
              <FlatList
                data={results.artists.slice(0, 10)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.resultItem}>
                    <Text style={styles.resultTitleText}>{item.name}</Text>
                    <Text style={styles.resultSubtitle}>{item.trackCount} tracks</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
              />
            </View>
          )}

          {!loading && results.albums.length > 0 && (
            <View style={styles.resultGroup}>
              <Text style={styles.resultTitle}>Albums</Text>
              <FlatList
                data={results.albums.slice(0, 10)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.resultItem}>
                    <Text style={styles.resultTitleText}>{item.title}</Text>
                    <Text style={styles.resultSubtitle}>{item.artistName}</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
              />
            </View>
          )}

          {!loading && results.playlists.length > 0 && (
            <View style={styles.resultGroup}>
              <Text style={styles.resultTitle}>Playlists</Text>
              <FlatList
                data={results.playlists.slice(0, 10)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.resultItem}>
                    <Text style={styles.resultTitleText}>{item.name}</Text>
                    <Text style={styles.resultSubtitle}>{item.trackCount} tracks</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
              />
            </View>
          )}

          {!loading && results.tracks.length === 0 && results.artists.length === 0 &&
            results.albums.length === 0 && results.playlists.length === 0 && (
              <Text style={styles.noResults}>No results for "{query}"</Text>
            )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#11131b',
  },
  searchBarContainer: {
    padding: 16,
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
  recentSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8d90a1',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  clearButton: {
    fontSize: 14,
    color: '#b5c4ff',
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a35',
  },
  recentText: {
    fontSize: 16,
    color: '#e2e1ee',
  },
  dismissText: {
    fontSize: 16,
    color: '#8d90a1',
  },
  resultsSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resultGroup: {
    marginBottom: 24,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8d90a1',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  resultItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a35',
  },
  resultTitleText: {
    fontSize: 16,
    color: '#e2e1ee',
    marginBottom: 2,
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#8d90a1',
  },
  noResults: {
    textAlign: 'center',
    color: '#8d90a1',
    marginTop: 40,
    fontSize: 16,
  },
  loading: {
    marginTop: 40,
  },
});