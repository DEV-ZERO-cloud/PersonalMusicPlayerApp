import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Box, TextComponent, IconButton, Chip, AlbumArt, Eyebrow, HeadlineSmall, BodySmall, PrimaryButton, Icon } from '../components/ui';
import { useQueue, useCurrentTrack, useCurrentIndex, usePlayer } from '../hooks/useStores';
import { mockTracks } from '../utils/mockData';
import { formatTime } from '../utils/format';

const queueTabs = ['A continuación', 'Reproducción automática', 'Historial'];

export const QueueScreen = () => {
  const queue = useQueue();
  const currentTrack = useCurrentTrack();
  const currentIndex = useCurrentIndex();
  const { clearQueue, setQueue } = usePlayer();
  const [activeTab, setActiveTab] = React.useState('A continuación');

  const activeTrack = queue[currentIndex]?.track || currentTrack;
  const upNext = queue.slice(currentIndex + 1);
  const history = queue.slice(0, currentIndex).reverse();
  const autoplay = mockTracks.slice(5, 10).map(t => ({ track: t, addedAt: Date.now(), source: 'autoplay' as const }));

  const getCurrentQueue = () => {
    switch (activeTab) {
      case 'A continuación': return upNext;
      case 'Reproducción automática': return autoplay;
      case 'Historial': return history;
      default: return upNext;
    }
  };

  const currentQueue = getCurrentQueue();

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Box row justifyContent="space-between" px={4} py={3} style={styles.header}>
        <Box>
          <Eyebrow>TU SESIÓN</Eyebrow>
          <HeadlineSmall mt={1}>Cola de reproducción</HeadlineSmall>
        </Box>
        <IconButton icon={<Icon name="x" size={20} />} label="Cerrar cola" onPress={() => {}} />
      </Box>

      <Box px={4} py={2} style={styles.summary}>
        <AlbumArt source={activeTrack?.artwork} size={38} borderRadius="md" />
        <Box flex={1} ml={3} minWidth={0}>
          <TextComponent variant="titleMedium" numberOfLines={1}>{activeTrack?.title}</TextComponent>
          <BodySmall color="muted">{activeTrack?.artist} · {formatTime(activeTrack?.duration || 0)}</BodySmall>
        </Box>
        <Box row center gap={1}>
          <TextComponent variant="bodySmall" color="muted">{queue.length} canciones</TextComponent>
          <BodySmall color="muted"> · 20 min restantes</BodySmall>
        </Box>
      </Box>

      <Box px={4} py={2} mx={-4} style={styles.tabs}>
        {queueTabs.map((tab) => (
          <Chip
            key={tab}
            variant={activeTab === tab ? 'selected' : 'default'}
            onPress={() => setActiveTab(tab)}
            style={{ marginRight: 8 }}
          >
            {tab}
          </Chip>
        ))}
      </Box>

      <Box row justifyContent="space-between" px={4} py={2} style={styles.queueLabel}>
        <Eyebrow>{activeTab === 'A continuación' ? 'SONANDO AHORA' : activeTab.toUpperCase()}</Eyebrow>
        <Box row center gap={1}>
          <BodySmall color="muted">Ir al reproductor</BodySmall>
          <Icon name="chevron-down" size={14} color="muted" />
        </Box>
      </Box>

      {currentQueue.length === 0 ? (
        <Box center px={4} py={12} style={styles.emptyState}>
          <Icon name="list-music" size={36} color="muted" />
          <TextComponent variant="bodyMedium" color="muted" mt={3} textAlign="center">
            {activeTab === 'A continuación' ? 'La cola está vacía' : activeTab === 'Historial' ? 'Sin historial reciente' : 'Autoplay desactivado'}
          </TextComponent>
          <BodySmall color="muted" mt={1} textAlign="center">
            {activeTab === 'A continuación' ? 'Añade canciones desde la biblioteca' : 'El historial aparecerá aquí'}
          </BodySmall>
        </Box>
      ) : (
        <Box px={4} gap={1} style={styles.queueList}>
          {currentQueue.map((item, index) => {
            const globalIndex = activeTab === 'A continuación' ? currentIndex + 1 + index : activeTab === 'Historial' ? currentIndex - 1 - index : -1;
            const isPlaying = globalIndex === currentIndex;
            return (
              <Box key={`${item.track.id}-${index}`} row center gap={3} py={2} style={styles.queueRow}>
                <Box width={22} center>
                  <TextComponent
                    variant="labelSmall"
                    color={isPlaying ? 'primary' : 'muted'}
                    style={{ textAlign: 'center', fontSize: 10 }}
                  >
                    {isPlaying ? '♪' : String(index + 1).padStart(2, '0')}
                  </TextComponent>
                </Box>
                <AlbumArt source={item.track.artwork} size={42} borderRadius="md" />
                <Box flex={1} minWidth={0} ml={2}>
                  <TextComponent
                    variant="titleSmall"
                    numberOfLines={1}
                    color={isPlaying ? 'primary' : 'white'}
                  >
                    {item.track.title}
                  </TextComponent>
                  <BodySmall color="muted" numberOfLines={1}>
                    {item.track.artist} · {formatTime(item.track.duration)}
                  </BodySmall>
                </Box>
                <Box row center gap={1}>
                  <Box p={2} bg="surface" borderRadius="full" center>
                    <Icon name="heart" size={16} color="muted" />
                  </Box>
                  <Box p={2} bg="surface" borderRadius="full" center>
                    <Icon name="drag" size={18} color="muted" />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      <Box px={4} py={4} style={styles.bottomActions}>
        <PrimaryButton variant="secondary" fullWidth style={{ marginBottom: 8 }}>
          <Icon name="shuffle" size={16} color="white" />
          <TextComponent variant="labelMedium" color="white">Mezclar cola</TextComponent>
        </PrimaryButton>
        <PrimaryButton fullWidth variant="outline">
          <Icon name="circle-plus" size={16} color="primary" />
          <TextComponent variant="labelMedium" color="primary">Añadir archivo</TextComponent>
        </PrimaryButton>
      </Box>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  header: {
    marginTop: -8,
  },
  summary: {
    backgroundColor: '#16161d',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#24242a',
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  tabs: {
    maxHeight: 38,
    borderBottomWidth: 1,
    borderBottomColor: '#24242a',
    paddingBottom: 2,
  },
  queueLabel: {
    paddingHorizontal: 4,
  },
  queueList: {
    paddingBottom: 80,
  },
  queueRow: {
    minHeight: 54,
  },
  emptyState: {
    gap: 8,
  },
  bottomActions: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#24242a',
  },
});