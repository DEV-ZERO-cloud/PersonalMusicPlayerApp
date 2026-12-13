import React, { useState } from 'react';
import { ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, TextComponent, IconButton, Input, AlbumArt, PrimaryButton, Eyebrow, BodySmall, Icon } from '../components/ui';
import { useCurrentTrack } from '../hooks/useStores';
import { mockTracks } from '../utils/mockData';

const cover = require('../assets/solaris-cover.png');

const genres = ['Ambient Electronic', 'Electronic', 'Synthwave', 'Synthpop', 'Ambient', 'Downtempo', 'Post-Rock', 'French House', 'Electro', 'Chillwave', 'IDM', 'Darkwave', 'New Wave', 'Minimal Techno'];

export const EditTrackScreen = () => {
  const currentTrack = useCurrentTrack();
  const track = currentTrack || mockTracks[0];
  const [title, setTitle] = useState(track.title);
  const [artist, setArtist] = useState(track.artist);
  const [selectedGenre, setSelectedGenre] = useState(track.genre || '');
  const [explicit, setExplicit] = useState(track.explicit || false);
  const [compilation, setCompilation] = useState(track.compilation || false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Box row justifyContent="space-between" px={4} py={3} style={styles.header}>
          <Box>
            <Eyebrow>BIBLIOTECA PERSONAL</Eyebrow>
            <HeadlineSmall mt={1}>Editar canción</HeadlineSmall>
          </Box>
          <IconButton icon={<Icon name="x" size={20} />} label="Cancelar edición" onPress={() => {}} />
        </Box>

        <Box center px={4} py={2} style={styles.coverSection}>
          <Box relative style={{ width: 220, height: 220, borderRadius: 12, overflow: 'hidden', backgroundColor: '#16161d' }}>
            <AlbumArt source={track.artwork} size="xxl" borderRadius="xl" />
            <Box absolute inset={0} style={{ backgroundColor: 'rgba(13, 13, 17, 0.6)' }} />
            <Box absolute inset={0} center>
              <Box row center gap={2} px={4} py={2} bg="rgba(255,255,255,0.9)" borderRadius="full">
                <Icon name="camera" size={15} color="white" />
                <TextComponent variant="labelSmall" color="black">Cambiar portada</TextComponent>
              </Box>
            </Box>
          </Box>
        </Box>

        <BodySmall color="muted" mt={1} textAlign="center" style={styles.helperText}>
          La portada cuadrada se verá mejor en tu biblioteca.
        </BodySmall>

        <Box px={4} py={3} style={styles.metadataHeader}>
          <Eyebrow>DETALLES DE LA CANCIÓN</Eyebrow>
          <Eyebrow color="primary">ID3</Eyebrow>
        </Box>

        <Box px={4} gap={4} style={styles.form}>
          <Input
            label="TÍTULO"
            value={title}
            onChangeText={setTitle}
            placeholder="Título de la canción"
            clearable
          />
          <Input
            label="ARTISTA"
            value={artist}
            onChangeText={setArtist}
            placeholder="Nombre del artista"
            clearable
          />
          <Input
            label="ÁLBUM"
            value={track.album}
            placeholder="Álbum"
            editable={false}
          />

          <Box gap={2}>
            <Eyebrow>GÉNERO</Eyebrow>
            <Box gap={2} style={styles.genreChips}>
              {genres.map((genre) => (
                <Box key={genre} style={{ marginRight: 8, marginBottom: 4 }}>
                  <Chip
                    variant={selectedGenre === genre ? 'selected' : 'outline'}
                    size="sm"
                    onPress={() => setSelectedGenre(selectedGenre === genre ? '' : genre)}
                  >
                    {genre}
                  </Chip>
                </Box>
              ))}
            </Box>
          </Box>

          <Box row gap={3} style={styles.toggles}>
            <Box flex={1} gap={2}>
              <Eyebrow>EXPLÍCITO</Eyebrow>
              <Box row center gap={2} p={3} bg="surface" borderRadius="md" borderWidth={1} borderColor="border">
                <Box
                  width={44}
                  height={26}
                  borderRadius={13}
                  bg={explicit ? 'primary' : 'surfaceContainer'}
                  style={{ justifyContent: explicit ? 'flex-end' : 'flex-start', padding: 2 }}
                >
                  <Box width={22} height={22} borderRadius={11} bg="white" />
                </Box>
                <TextComponent variant="labelSmall" color={explicit ? 'primary' : 'muted'}>
                  {explicit ? 'Sí' : 'No'}
                </TextComponent>
              </Box>
            </Box>
            <Box flex={1} gap={2}>
              <Eyebrow>COMPILATION</Eyebrow>
              <Box row center gap={2} p={3} bg="surface" borderRadius="md" borderWidth={1} borderColor="border">
                <Box
                  width={44}
                  height={26}
                  borderRadius={13}
                  bg={compilation ? 'primary' : 'surfaceContainer'}
                  style={{ justifyContent: compilation ? 'flex-end' : 'flex-start', padding: 2 }}
                >
                  <Box width={22} height={22} borderRadius={11} bg="white" />
                </Box>
                <TextComponent variant="labelSmall" color={compilation ? 'primary' : 'muted'}>
                  {compilation ? 'Sí' : 'No'}
                </TextComponent>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box px={4} py={3} style={styles.dangerZone}>
          <Box row center gap={2} p={3} bg="surface" borderRadius="md" style={{ flexDirection: 'row-reverse' }}>
            <Icon name="trash" size={16} color="danger" />
            <TextComponent variant="labelMedium" color="danger">Quitar archivo de la biblioteca</TextComponent>
          </Box>
        </Box>

        <Box px={4} py={4} gap={3} style={styles.actions}>
          <PrimaryButton fullWidth size="lg" onPress={handleSave}>
            <Icon name="check" size={17} color="white" />
            <TextComponent variant="labelLarge" color="white">Guardar cambios</TextComponent>
          </PrimaryButton>
        </Box>

        {saved && (
          <Box px={4} pb={4}>
            <Box center px={4} py={2} bg="surface" borderRadius="full" style={{ alignSelf: 'center', borderWidth: 1, borderColor: '#24242a' }}>
              <TextComponent variant="labelSmall" color="white">Cambios guardados</TextComponent>
            </Box>
          </Box>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d11',
  },
  content: {
    paddingBottom: 20,
    gap: 4,
  },
  header: {
    marginTop: -8,
  },
  coverSection: {
    marginTop: 8,
  },
  helperText: {
    marginTop: 4,
  },
  metadataHeader: {
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#24242a',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  form: {
    paddingTop: 8,
  },
  genreChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  toggles: {
    flexDirection: 'row',
    marginTop: 4,
  },
  dangerZone: {
    marginTop: 8,
  },
  actions: {
    marginTop: 16,
    paddingBottom: 20,
  },
});