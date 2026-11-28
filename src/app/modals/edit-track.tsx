import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EditTrackModal() {
  const [title, setTitle] = useState('Midnight Echoes');
  const [artist, setArtist] = useState('Kiasmos, Ólafur Arnalds');
  const [album, setAlbum] = useState('Late Night Chill');
  const [genre, setGenre] = useState('Electronic');
  const [year, setYear] = useState('2024');
  const [trackNumber, setTrackNumber] = useState('5');
  const [discNumber, setDiscNumber] = useState('1');
  const [explicit, setExplicit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.handle} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.cancelButton} onPress={() => {}}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Ionicons name="equalizer" size={18} color="#b5c4ff" />
        </View>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
          <Ionicons name={isSaving ? 'sync' : 'check'} size={20} color="#11131b" />
          <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.modalTitle}>Edit Track Info</Text>

      <View style={styles.artworkSection}>
        <Image
          source={{ uri: 'https://via.placeholder.com/200' }}
          style={styles.artwork}
        />
        <View style={styles.artworkOverlay}>
          <TouchableOpacity style={styles.artworkButton}>
            <Ionicons name="camera" size={20} color="#11131b" />
            <Text style={styles.artworkButtonText}>Replace</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.artworkButtonSecondary}>
            <Ionicons name="time" size={20} color="#e2e1ee" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.artworkHint}>Recommended 1400×1400px • PNG or JPG</Text>

      <ScrollView contentContainerStyle={styles.formContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Metadata Details</Text>
          <Text style={styles.sectionBadge}>ID3v2.4</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Track Title</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Track title"
            />
            <TouchableOpacity onPress={() => setTitle('')}>
              <Ionicons name="close-circle" size={24} color="#8d90a1" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>Artist(s)</Text>
            <TouchableOpacity style={styles.addArtistButton}>
              <Ionicons name="add" size={16} color="#b5c4ff" />
              <Text style={styles.addArtistText}>Add Co-Artist</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            value={artist}
            onChangeText={setArtist}
            placeholder="Artist name"
          />
        </View>

        <View style={styles.fieldRow}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Album</Text>
            <TextInput
              style={styles.input}
              value={album}
              onChangeText={setAlbum}
              placeholder="Album name"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Genre</Text>
            <TextInput
              style={styles.input}
              value={genre}
              onChangeText={setGenre}
              placeholder="Genre"
            />
          </View>
        </View>

        <View style={styles.fieldRow}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Year</Text>
            <TextInput
              style={styles.input}
              value={year}
              onChangeText={setYear}
              placeholder="Year"
              keyboardType="numeric"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Track #</Text>
            <TextInput
              style={styles.input}
              value={trackNumber}
              onChangeText={setTrackNumber}
              placeholder="#"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.fieldRow}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Disc #</Text>
            <TextInput
              style={styles.input}
              value={discNumber}
              onChangeText={setDiscNumber}
              placeholder="#"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <Ionicons name="information-circle" size={18} color="#b5c4ff" />
              <Text style={styles.toggleTitle}>Explicit Content</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.toggleSwitch,
                explicit && styles.toggleSwitchOn,
              ]}
              onPress={() => setExplicit(!explicit)}
            >
              <View
                style={[
                  styles.toggleThumb,
                  explicit && styles.toggleThumbOn,
                ]}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <Ionicons name="musical-note" size={18} color="#b5c4ff" />
              <Text style={styles.toggleTitle}>Master Track</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.toggleSwitch,
                styles.toggleSwitchOn,
              ]}
            >
              <View style={styles.toggleThumbOn} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.dangerButton}>
        <Ionicons name="trash" size={20} color="#ff6b6b" />
        <Text style={styles.dangerText}>Remove File from Library</Text>
      </TouchableOpacity>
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
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#8d90a1',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#b5c4ff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
    color: '#11131b',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e2e1ee',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  artworkSection: {
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  artwork: {
    width: 160,
    height: 160,
    borderRadius: 8,
  },
  artworkOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  artworkButton: {
    flexDirection: 'row',
    alignItems: 'center,
    backgroundColor: '#e2e1ee',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  artworkButtonText: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: '700',
    color: '#11131b',
  },
  artworkButtonSecondary: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1d1f28',
    justifyContent: 'center',
    alignItems: 'center',
  },
  artworkHint: {
    fontSize: 12,
    color: '#8d90a1',
    marginBottom: 16,
    textAlign: 'center',
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#b5c4ff',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionBadge: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8d90a1',
  },
  field: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8d90a1',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldRow > *: {
    flex: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#1d1f28',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#e2e1ee',
    borderWidth: 1,
    borderColor: '#2a2a35',
  },
  addArtistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  addArtistText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#b5c4ff',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  toggleLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleTitle: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '500',
    color: '#e2e1ee',
  },
  toggleSwitch: {
    width: 48,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2a2a35',
    padding: 2,
    justifyContent: 'center',
  },
  toggleSwitchOn: {
    backgroundColor: '#b5c4ff',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#e2e1ee',
  },
  toggleThumbOn: {
    marginLeft: 26,
    backgroundColor: '#11131b',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#1d1f28',
    borderWidth: 1,
    borderColor: '#ff6b6b',
  },
  dangerText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#ff6b6b',
  },
});