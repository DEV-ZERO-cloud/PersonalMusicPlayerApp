import React, { useMemo } from 'react';
import { ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { Box, TextComponent, Chip, AlbumArt, Eyebrow, HeadlineSmall, BodySmall, PrimaryButton, Icon } from '../components/ui';
import { useTracks, useRecentlyPlayed, useFavorites } from '../hooks/useStores';
import { mockTracks, mockAlbums, mockPlaylists, moodCategories } from '../utils/mockData';
import { formatTime } from '../utils/format';

const cover = require('../assets/solaris-cover.png');

const recentItems = [
  { title: 'Deep Atmospheric', subtitle: 'Tycho · Bonobo', artwork: cover },
  { title: 'Analog Dreams', subtitle: 'Jon Hopkins', artwork: cover },
  { title: 'Sub Focus', subtitle: 'Kiasmos', artwork: cover },
  { title: 'Late Night Drive', subtitle: 'Bicep', artwork: cover },
];

const featureCard = {
  title: 'El pulso de\nla noche.',
  description: 'Texturas profundas, ritmos que se quedan.',
  artwork: cover,
};

const newReleases = mockTracks.slice(1, 4);

export const HomeScreen = () => {
  const tracks = useTracks();
  const recentlyPlayed = useRecentlyPlayed();
  const favorites = useFavorites();
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [refreshing, setRefreshing] = React.useState(false);

  const filteredTracks = useMemo(() => {
    if (selectedCategory === 'All') return tracks;
    return tracks.filter((t) => t.genre === selectedCategory);
  }, [tracks, selectedCategory]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#346cfa']} />}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Box row justifyContent="space-between" px={4} py={2} gap={3}>
        <Box>
          <Eyebrow>{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</Eyebrow>
          <HeadlineSmall mt={1}>Tu espacio sonoro.</HeadlineSmall>
        </Box>
        <Box center>
          <Icon name="clock" size={22} color="muted" />
        </Box>
      </Box>

      <Box px={4} py={1} mx={-4}>
        {moodCategories.map((category) => (
          <Chip
            key={category}
            variant={selectedCategory === category ? 'selected' : 'default'}
            onPress={() => setSelectedCategory(category)}
            style={{ marginRight: 8 }}
          >
            {category}
          </Chip>
        ))}
      </Box>

      <Box px={4} py={2} gap={2} row justifyContent="space-between">
        <Box>
          <Eyebrow>RETOMA EL RITMO</Eyebrow>
          <HeadlineSmall mt={1}>Escuchado hace poco</HeadlineSmall>
        </Box>
        <Box row center gap={1}>
          <BodySmall color="muted">Ver todo</BodySmall>
          <Icon name="chevron-right" size={14} color="muted" />
        </Box>
      </Box>

      <Box px={4} gap={2} style={{ marginBottom: 24 }}>
        {recentItems.map((item, index) => (
          <Box key={item.title} row center gap={3} p={3} bg="surface" borderRadius="lg" style={{ width: '48%', marginRight: index % 2 === 0 ? 8 : 0 }}>
            <AlbumArt source={item.artwork} size={44} borderRadius="md" />
            <Box flex={1} minWidth={0}>
              <TextComponent variant="titleSmall" numberOfLines={1}>{item.title}</TextComponent>
              <BodySmall color="muted" numberOfLines={1}>{item.subtitle}</BodySmall>
            </Box>
          </Box>
        ))}
      </Box>

      <Box px={4} py={2} gap={2} row justifyContent="space-between">
        <Box>
          <Eyebrow style={{ color: 'primary' }}>MEZCLA PARA TI</Eyebrow>
          <HeadlineSmall mt={1}>{featureCard.title}</HeadlineSmall>
          <BodySmall color="muted" mt={1} style={{ maxWidth: 180 }}>{featureCard.description}</BodySmall>
          <PrimaryButton mt={3} size="sm">
            <Icon name="play" size={14} color="white" />
            <TextComponent variant="labelSmall" color="white">Escuchar mezcla</TextComponent>
          </PrimaryButton>
        </Box>
        <Box relative style={{ width: '43%', marginRight: -15 }}>
          <AlbumArt source={featureCard.artwork} size="xxl" borderRadius="xl" style={{ transform: [{ rotate: '5deg' }] }} />
        </Box>
      </Box>

      <Box px={4} py={2} gap={2} row justifyContent="space-between">
        <Box>
          <Eyebrow>ACABA DE LLEGAR</Eyebrow>
          <HeadlineSmall mt={1}>Novedades para ti</HeadlineSmall>
        </Box>
        <Box row center gap={1}>
          <BodySmall color="muted">Más</BodySmall>
          <Icon name="chevron-right" size={14} color="muted" />
        </Box>
      </Box>

      <Box px={4} gap={2} style={{ paddingBottom: 100 }}>
        {newReleases.map((track, index) => (
          <Box key={track.id} row center gap={3} py={2} style={{ minHeight: 56 }}>
            <Box row center gap={3} flex={1} minWidth={0}>
              <AlbumArt source={track.artwork} size={46} borderRadius="md" />
              <Box flex={1} minWidth={0}>
                <TextComponent variant="titleMedium" numberOfLines={1}>{track.title}</TextComponent>
                <BodySmall color="muted" numberOfLines={1}>{track.album} · {track.artist}</BodySmall>
              </Box>
            </Box>
            <Box row center gap={2}>
              <Box p={2} bg="surface" borderRadius="full" center>
                <Icon name="circle-plus" size={18} color="muted" />
              </Box>
              <Box p={2} bg="primary" borderRadius="full" center>
                <Icon name="play" size={18} color="white" />
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 8,
    paddingBottom: 24,
    gap: 8,
  },
});