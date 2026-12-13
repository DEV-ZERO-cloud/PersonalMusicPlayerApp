import React from 'react';
import { Box, TextComponent, Input, Chip, Eyebrow } from '../ui';
import { Track } from '../../types/music';

const genres = ['Ambient Electronic', 'Electronic', 'Synthwave', 'Synthpop', 'Ambient', 'Downtempo', 'Post-Rock', 'French House', 'Electro', 'Chillwave', 'IDM', 'Darkwave', 'New Wave', 'Minimal Techno'];

interface MetadataFormProps {
  track: Track;
  title: string;
  setTitle: (title: string) => void;
  artist: string;
  setArtist: (artist: string) => void;
  selectedGenre: string;
  setSelectedGenre: (genre: string) => void;
  explicit: boolean;
  setExplicit: (explicit: boolean) => void;
  compilation: boolean;
  setCompilation: (compilation: boolean) => void;
}

export const MetadataForm = ({
  track,
  title,
  setTitle,
  artist,
  setArtist,
  selectedGenre,
  setSelectedGenre,
  explicit,
  setExplicit,
  compilation,
  setCompilation,
}: MetadataFormProps) => {
  return (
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
          <Box row center gap={2} p={3} bg="surface" borderRadius="md" borderWidth={1} borderColor="border" onPress={() => setExplicit(!explicit)}>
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
          <Box row center gap={2} p={3} bg="surface" borderRadius="md" borderWidth={1} borderColor="border" onPress={() => setCompilation(!compilation)}>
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
  );
};

const styles = {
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
};