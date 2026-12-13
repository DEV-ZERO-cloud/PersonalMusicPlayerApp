import { useState } from 'react'
import Slider from '@react-native-community/slider'
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  AudioLines,
  ArrowDown,
  ArrowLeft,
  BatteryMedium,
  Check,
  ChevronDown,
  ChevronRight,
  CirclePlus,
  Clock3,
  Heart,
  Home,
  Library,
  ListMusic,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Repeat2,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Wifi,
  X,
} from 'lucide-react-native'

const cover = require('../assets/solaris-cover.png')
const tracksSeed = [
  { title: 'Solaris', artist: 'Tycho', album: 'Infinite Prism', duration: '4:18' },
  { title: 'Digital Mirage', artist: 'Justice', album: 'Hyperdrama', duration: '3:42' },
  { title: 'Resonance Frequency', artist: 'HOME', album: 'Odyssey', duration: '4:18' },
  { title: 'After Dark Drive', artist: 'Mr. Kitty', album: 'Time', duration: '3:15' },
  { title: 'Vapor Haze', artist: 'Com Truise', album: 'Iteration', duration: '4:51' },
]
const categories = ['All', 'Workout', 'Focus', 'Chill', 'Commute']
const recent = [
  ['Deep Atmospheric', 'Tycho · Bonobo'],
  ['Analog Dreams', 'Jon Hopkins'],
  ['Sub Focus', 'Kiasmos'],
  ['Late Night Drive', 'Bicep'],
]
const navigation = [
  { id: 'home', label: 'Inicio', Icon: Home },
  { id: 'search', label: 'Buscar', Icon: Search },
  { id: 'library', label: 'Biblioteca', Icon: Library },
  { id: 'playing', label: 'Reproduciendo', Icon: AudioLines },
] as const

type Screen = 'home' | 'search' | 'library' | 'playing' | 'queue' | 'edit'
type Track = (typeof tracksSeed)[number]

export function ResonanceNative() {
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions()
  const playerArtworkSize = Math.min(viewportWidth - 36, viewportHeight < 700 ? 200 : 300)
  const [screen, setScreen] = useState<Screen>('home')
  const [category, setCategory] = useState('All')
  const [playing, setPlaying] = useState(true)
  const [liked, setLiked] = useState(false)
  const [queueTab, setQueueTab] = useState('A continuación')
  const [tracks, setTracks] = useState<Track[]>(tracksSeed)
  const [current, setCurrent] = useState(0)
  const [trackTitle, setTrackTitle] = useState(tracksSeed[0].title)
  const [artistName, setArtistName] = useState(tracksSeed[0].artist)
  const [saved, setSaved] = useState(false)
  const [progress, setProgress] = useState('38')

  const activeTrack = tracks[current] ?? tracks[0]
  const openTrack = (index: number) => {
    if (!tracks.length) return
    const nextIndex = ((index % tracks.length) + tracks.length) % tracks.length
    setCurrent(nextIndex)
    setTrackTitle(tracks[nextIndex].title)
    setArtistName(tracks[nextIndex].artist)
    setPlaying(true)
    setScreen('playing')
  }
  const saveTrack = () => {
    setTracks((items) => items.map((item, index) => index === current ? { ...item, title: trackTitle, artist: artistName } : item))
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
    setScreen('playing')
  }
  const cancelEdit = () => {
    setTrackTitle(activeTrack.title)
    setArtistName(activeTrack.artist)
    setScreen('playing')
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      {Platform.OS === 'web' && <View style={styles.statusBar} accessibilityLabel="Barra de estado Android">
        <Text style={styles.statusTime}>9:41</Text>
        <View style={styles.statusIcons}><AudioLines size={14} color={colors.white} /><Wifi size={14} color={colors.white} /><BatteryMedium size={16} color={colors.white} /></View>
      </View>}
      <View style={styles.topbar}>
        {screen === 'edit' ? (
          <IconButton label="Volver" onPress={cancelEdit}><ArrowLeft /></IconButton>
        ) : (
          <Pressable style={styles.brand} onPress={() => setScreen('home')} accessibilityRole="button" accessibilityLabel="Resonance, inicio">
            <View style={styles.brandMark}><AudioLines size={19} color={colors.blue} /></View><Text style={styles.brandText}>Resonance</Text>
          </Pressable>
        )}
        {screen === 'edit' ? <Text style={styles.topbarLabel}>Editar canción</Text> : <Text style={styles.hifiBadge}>HI-FI</Text>}
        {screen === 'edit' ? (
          <Pressable style={styles.textAction} onPress={saveTrack} accessibilityRole="button"><Check size={18} color={colors.blue} /><Text style={styles.textActionLabel}>Guardar</Text></Pressable>
        ) : (
          <IconButton label="Ajustes de audio" onPress={() => setScreen('library')}><SlidersHorizontal /></IconButton>
        )}
      </View>

      <ScrollView key={screen} style={styles.scroll} contentContainerStyle={[styles.mainContent, (screen === 'playing' || screen === 'edit') && styles.mainContentCompact]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {screen === 'home' && <>
          <View style={styles.greetingRow}>
            <View><Eyebrow>VIERNES, 24 DE MAYO</Eyebrow><Text style={styles.greetingTitle}>Tu espacio sonoro.</Text></View>
            <IconButton label="Actividad reciente" outlined onPress={() => setScreen('library')}><Clock3 size={19} /></IconButton>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroller} contentContainerStyle={styles.categoryRow}>
            {categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipSelected]} accessibilityRole="tab" accessibilityState={{ selected: category === item }}><Text style={[styles.chipText, category === item && styles.chipTextSelected]}>{item}</Text></Pressable>)}
          </ScrollView>
          <View style={styles.sectionBlock}>
            <SectionHeading eyebrow="RETOMA EL RITMO" title="Escuchado hace poco" action="Ver todo" onAction={() => setScreen('library')} />
            <View style={styles.recentGrid}>{recent.map(([title, subtitle], index) => <Pressable style={styles.recentItem} key={title} onPress={() => openTrack(index % tracks.length)}><AlbumArt variation={index} size={44} /><View style={styles.trackCopy}><Text numberOfLines={1} style={styles.trackTitle}>{title}</Text><Text numberOfLines={1} style={styles.trackSubtitle}>{subtitle}</Text></View></Pressable>)}</View>
          </View>
          <View style={styles.featureCard}>
            <View style={styles.featureCopy}><View style={styles.eyebrowLine}><Sparkles size={12} color={colors.blue} /><Eyebrow color={colors.blue}>MEZCLA PARA TI</Eyebrow></View><Text style={styles.featureTitle}>El pulso de{ '\n' }la noche.</Text><Text style={styles.featureDescription}>Texturas profundas, ritmos que se quedan.</Text><PrimaryButton onPress={() => openTrack(0)}><Play size={14} fill={colors.white} color={colors.white} /><Text style={styles.primaryButtonText}>Escuchar mezcla</Text></PrimaryButton></View>
            <Image source={cover} style={styles.featureArt} accessibilityLabel="Portada de Solaris: eclipse azul sobre un océano nocturno" />
          </View>
          <View style={styles.sectionBlock}>
            <SectionHeading eyebrow="ACABA DE LLEGAR" title="Novedades para ti" action="Más" onAction={() => setScreen('library')} />
            {tracks.slice(1, 4).map((track, index) => <View style={styles.releaseRow} key={`${track.title}-${index}`}><Pressable style={styles.trackMain} onPress={() => openTrack(index + 1)}><AlbumArt variation={index + 2} size={46} /><View style={styles.trackCopy}><Text numberOfLines={1} style={styles.trackTitle}>{track.title}</Text><Text numberOfLines={1} style={styles.trackSubtitle}>{track.album} · {track.artist}</Text></View></Pressable><IconButton label={`Agregar ${track.title} a la cola`} compact onPress={() => setScreen('queue')}><CirclePlus /></IconButton><IconButton label={`Reproducir ${track.title}`} compact onPress={() => openTrack(index + 1)}><Play size={17} fill={colors.white} /></IconButton></View>)}
          </View>
        </>}

        {screen === 'playing' && <View style={styles.playerScreen}>
          <View style={styles.playerToolbar}><IconButton label="Volver al inicio" onPress={() => setScreen('home')}><ArrowDown /></IconButton><Eyebrow>REPRODUCIENDO</Eyebrow><IconButton label="Abrir cola" onPress={() => setScreen('queue')}><ListMusic /></IconButton></View>
          <Pressable style={[styles.heroArtButton, { width: playerArtworkSize, height: playerArtworkSize }]} onPress={() => setScreen('edit')} accessibilityRole="button" accessibilityLabel="Editar información de la canción"><Image source={cover} style={styles.heroArt} accessibilityLabel="Portada del álbum Infinite Prism" /><View style={styles.editHint}><SlidersHorizontal size={14} color={colors.white} /><Text style={styles.editHintText}>Editar canción</Text></View></Pressable>
          <View style={styles.nowPlayingInfo}><View style={styles.trackCopy}><Text numberOfLines={1} style={styles.nowPlayingTitle}>{trackTitle}</Text><Text numberOfLines={1} style={styles.nowPlayingSubtitle}>{artistName} · {activeTrack.album}</Text></View><IconButton label={liked ? 'Quitar de favoritos' : 'Añadir a favoritos'} onPress={() => setLiked(!liked)}><Heart color={liked ? colors.blue : colors.muted} fill={liked ? colors.blue : 'transparent'} /></IconButton></View>
          <View style={styles.scrubberWrap}><Slider accessibilityLabel="Progreso de reproducción" minimumValue={0} maximumValue={100} value={Number(progress)} onValueChange={(value) => setProgress(String(Math.round(value)))} minimumTrackTintColor={colors.blue} maximumTrackTintColor={colors.surface} thumbTintColor={colors.white} style={styles.progressSlider} /><View style={styles.timeRow}><Text style={styles.timeText}>1:42</Text><Text style={styles.timeText}>{activeTrack.duration}</Text></View></View>
          <View style={styles.playbackControls}><IconButton label="Reproducción aleatoria" onPress={() => setTracks([...tracks].reverse())}><Shuffle color={colors.muted} /></IconButton><IconButton label="Anterior" onPress={() => openTrack(current - 1)}><SkipBack fill={colors.white} /></IconButton><Pressable style={styles.playCircle} onPress={() => setPlaying(!playing)} accessibilityRole="button" accessibilityLabel={playing ? 'Pausar' : 'Reproducir'}>{playing ? <Pause size={24} fill={colors.white} color={colors.white} /> : <Play size={24} fill={colors.white} color={colors.white} />}</Pressable><IconButton label="Siguiente" onPress={() => openTrack(current + 1)}><SkipForward fill={colors.white} /></IconButton><IconButton label="Repetir" onPress={() => setPlaying(true)}><Repeat2 color={colors.muted} /></IconButton></View>
          <View style={styles.playerFooter}><View style={styles.footerItem}><Volume2 size={17} color={colors.muted} /><Text style={styles.footerText}>Este dispositivo</Text></View><Pressable style={styles.footerItem} onPress={() => setScreen('queue')}><ListMusic size={17} color={colors.white} /><Text style={styles.footerTextBright}>Cola</Text></Pressable></View>
          {saved && <Text accessibilityRole="alert" style={styles.toast}>Cambios guardados</Text>}
        </View>}

        {screen === 'queue' && <View style={styles.queueScreen}>
          <View style={styles.pageTitleRow}><View><Eyebrow>TU SESIÓN</Eyebrow><Text style={styles.pageTitle}>Cola de reproducción</Text></View><IconButton label="Cerrar cola" onPress={() => setScreen('playing')}><X /></IconButton></View>
          <View style={styles.queueSummary}><AlbumArt variation={0} size={38} /><Text style={styles.queueSummaryText}><Text style={styles.trackTitle}>{tracks.length} canciones</Text><Text style={styles.trackSubtitle}> · 20 min restantes</Text></Text><Pressable onPress={() => { setTracks([activeTrack]); setCurrent(0) }}><Text style={styles.subtleLink}>Limpiar</Text></Pressable></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.queueTabScroller} contentContainerStyle={styles.queueTabs}>{['A continuación', 'Reproducción automática', 'Historial'].map((tab) => <Pressable key={tab} style={[styles.queueTab, queueTab === tab && styles.queueTabActive]} onPress={() => setQueueTab(tab)} accessibilityRole="tab" accessibilityState={{ selected: queueTab === tab }}><Text style={[styles.queueTabText, queueTab === tab && styles.queueTabTextActive]}>{tab}</Text></Pressable>)}</ScrollView>
          <View style={styles.queueLabel}><Eyebrow>{queueTab === 'A continuación' ? 'SONANDO AHORA' : queueTab.toUpperCase()}</Eyebrow><Pressable style={styles.subtleAction} onPress={() => setScreen('playing')}><Text style={styles.subtleLink}>Ir al reproductor</Text><ChevronDown size={14} color={colors.muted} /></Pressable></View>
          {(queueTab === 'Historial' ? [...tracks].reverse() : tracks).map((track, index) => <View style={styles.queueRow} key={`${track.title}-${index}`}><Pressable style={styles.queueTrack} onPress={() => openTrack(tracks.findIndex((item) => item.title === track.title))}><Text style={[styles.queueNumber, track.title === activeTrack.title && styles.currentTrack]}>{track.title === activeTrack.title ? '♪' : String(index + 1).padStart(2, '0')}</Text><AlbumArt variation={index} size={42} /><View style={styles.trackCopy}><Text numberOfLines={1} style={[styles.trackTitle, track.title === activeTrack.title && styles.currentTrack]}>{track.title}</Text><Text style={styles.trackSubtitle}>{track.artist} · {track.duration}</Text></View></Pressable><IconButton label={`Favorito ${track.title}`} compact onPress={() => setLiked(!liked)}><Heart color={liked ? colors.blue : colors.muted} /></IconButton></View>)}
          <PrimaryButton secondary onPress={() => setTracks([...tracks].reverse())}><Shuffle size={16} color={colors.white} /><Text style={styles.primaryButtonText}>Mezclar cola</Text></PrimaryButton>
        </View>}

        {screen === 'edit' && <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.editScreen}>
          <View style={styles.pageTitleRow}><View><Eyebrow>BIBLIOTECA PERSONAL</Eyebrow><Text style={styles.pageTitle}>Editar canción</Text></View><IconButton label="Cancelar edición" onPress={cancelEdit}><X /></IconButton></View>
          <Pressable style={styles.editCover} accessibilityRole="button" accessibilityLabel="Cambiar portada del álbum"><Image source={cover} style={styles.editCoverImage} /><View style={styles.editCoverLabel}><Music2 size={15} color={colors.white} /><Text style={styles.editHintText}>Cambiar portada</Text></View></Pressable>
          <Text style={styles.helperText}>La portada cuadrada se verá mejor en tu biblioteca.</Text>
          <View style={styles.metadataHeading}><Eyebrow>DETALLES DE LA CANCIÓN</Eyebrow><Eyebrow>ID3</Eyebrow></View>
          <FormField label="TÍTULO" value={trackTitle} onChangeText={setTrackTitle} /><FormField label="ARTISTA" value={artistName} onChangeText={setArtistName} /><FormField label="ÁLBUM" value={activeTrack.album} editable={false} />
          <Pressable style={styles.removeFile} onPress={() => setScreen('library')}><X size={16} color={colors.muted} /><Text style={styles.removeFileText}>Quitar archivo de la biblioteca</Text></Pressable>
          <PrimaryButton onPress={saveTrack}><Check size={17} color={colors.white} /><Text style={styles.primaryButtonText}>Guardar cambios</Text></PrimaryButton>
          {saved && <Text accessibilityRole="alert" style={styles.toast}>Cambios guardados</Text>}
        </KeyboardAvoidingView>}

        {screen === 'search' && <View style={styles.simpleScreen}><Eyebrow>ENCUENTRA TU SIGUIENTE CANCIÓN</Eyebrow><Text style={styles.simpleTitle}>¿Qué quieres{ '\n' }escuchar?</Text><View style={styles.searchField}><Search size={19} color={colors.muted} /><TextInput placeholder="Canciones, artistas, álbumes" placeholderTextColor={colors.muted} style={styles.searchInput} accessibilityLabel="Buscar música" /></View><Text style={styles.sectionTitle}>Explora por estado de ánimo</Text><View style={styles.browseGrid}>{['Enfoque', 'Chill', 'Energía', 'Noche'].map((mood) => <Pressable key={mood} style={styles.browseTile} onPress={() => { setCategory(mood); setScreen('home') }}><Text style={styles.browseTitle}>{mood}</Text><ArrowDown size={16} color={colors.blue} /></Pressable>)}</View></View>}

        {screen === 'library' && <View style={styles.simpleScreen}><Eyebrow>TODO LO QUE TE GUSTA</Eyebrow><Text style={styles.simpleTitle}>Tu biblioteca.</Text><Pressable style={styles.libraryFilter}><SlidersHorizontal size={17} color={colors.white} /><Text style={styles.libraryFilterText}>Recientes</Text><ChevronDown size={16} color={colors.white} /></Pressable><View>{['Tus favoritos', 'Escuchado hace poco', 'Álbumes guardados', 'Listas de reproducción'].map((item, index) => { const Icon = [Heart, Clock3, Library, ListMusic][index]; return <Pressable key={item} style={styles.libraryItem} onPress={() => index === 0 ? setScreen('queue') : setScreen('home')}><View style={styles.libraryIcon}><Icon size={18} color={colors.blue} /></View><View style={styles.libraryCopy}><Text style={styles.trackTitle}>{item}</Text><Text style={styles.trackSubtitle}>{index === 0 ? '18 canciones' : 'Actualizado recientemente'}</Text></View><ChevronRight size={18} color={colors.muted} /></Pressable> })}</View></View>}
      </ScrollView>

      {screen !== 'playing' && screen !== 'edit' && <View style={styles.bottomDock}>
        <View style={styles.miniPlayer}><Pressable style={styles.miniOpen} onPress={() => setScreen('playing')} accessibilityRole="button" accessibilityLabel={`Abrir reproductor: ${trackTitle}`}><AlbumArt variation={0} size={42} /><View style={styles.trackCopy}><Text numberOfLines={1} style={styles.miniTitle}>{trackTitle}</Text><Text numberOfLines={1} style={styles.miniSubtitle}>{artistName} · {activeTrack.album}</Text></View></Pressable><Pressable style={styles.miniPlay} onPress={() => setPlaying(!playing)} accessibilityRole="button" accessibilityLabel={playing ? 'Pausar' : 'Reproducir'}>{playing ? <Pause size={17} fill={colors.background} color={colors.background} /> : <Play size={17} fill={colors.background} color={colors.background} />}</Pressable></View>
        <View style={styles.miniProgress}><View style={styles.miniProgressFill} /></View>
        <View style={styles.bottomNav}>{navigation.map(({ id, label, Icon }) => <Pressable key={id} style={styles.navItem} onPress={() => setScreen(id)} accessibilityRole="tab" accessibilityState={{ selected: screen === id }}><Icon size={20} color={screen === id ? colors.blue : colors.muted} strokeWidth={screen === id ? 2.3 : 1.8} /><Text style={[styles.navLabel, screen === id && styles.navLabelActive]}>{label}</Text></Pressable>)}</View>
      </View>}
    </SafeAreaView>
  )
}

function Eyebrow({ children, color = colors.muted }: { children: string; color?: string }) {
  return <Text style={[styles.eyebrow, { color }]}>{children}</Text>
}

function AlbumArt({ variation = 0, size = 46 }: { variation?: number; size?: number }) {
  return <View style={[styles.albumArt, { width: size, height: size }, variation % 4 === 1 ? styles.artOne : variation % 4 === 2 ? styles.artTwo : variation % 4 === 3 ? styles.artThree : undefined]}><Image source={cover} style={styles.albumImage} /></View>
}

function IconButton({ children, label, onPress, compact = false, outlined = false }: { children: React.ReactNode; label: string; onPress: () => void; compact?: boolean; outlined?: boolean }) {
  return <Pressable style={[styles.iconButton, compact && styles.iconButtonCompact, outlined && styles.iconButtonOutlined]} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>{children}</Pressable>
}

function SectionHeading({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action: string; onAction: () => void }) {
  return <View style={styles.sectionHeading}><View><Eyebrow>{eyebrow}</Eyebrow><Text style={styles.sectionTitle}>{title}</Text></View><Pressable style={styles.subtleAction} onPress={onAction}><Text style={styles.subtleLink}>{action}</Text><ChevronRight size={15} color={colors.muted} /></Pressable></View>
}

function PrimaryButton({ children, onPress, secondary = false }: { children: React.ReactNode; onPress: () => void; secondary?: boolean }) {
  return <Pressable style={[styles.primaryButton, secondary && styles.secondaryButton]} onPress={onPress} accessibilityRole="button"><View style={styles.buttonContent}>{children}</View></Pressable>
}

function FormField({ label, value, onChangeText, editable = true }: { label: string; value: string; onChangeText?: (value: string) => void; editable?: boolean }) {
  return <View style={styles.formField}><Text style={styles.formLabel}>{label}</Text><TextInput value={value} onChangeText={onChangeText} editable={editable} style={[styles.formInput, !editable && styles.readOnlyInput]} accessibilityLabel={label} /></View>
}

const colors = {
  background: '#0d0d11',
  surface: '#16161d',
  white: '#ffffff',
  muted: '#8e8e93',
  blue: '#346cfa',
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  statusBar: { height: 27, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusTime: { color: colors.white, fontSize: 11, fontWeight: '700' },
  statusIcons: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  topbar: { height: 54, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#24242a' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 122 },
  brandMark: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  brandText: { color: colors.white, fontSize: 16, fontWeight: '700', letterSpacing: -0.6 },
  hifiBadge: { overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 5, borderWidth: 1, borderColor: colors.surface, borderRadius: 99, color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  topbarLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  textAction: { minWidth: 92, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  textActionLabel: { color: colors.blue, fontSize: 13, fontWeight: '700' },
  scroll: { flex: 1 },
  mainContent: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 180, gap: 27 },
  mainContentCompact: { paddingTop: 14, paddingBottom: 20, gap: 12 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  greetingTitle: { marginTop: 6, color: colors.white, fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -1.1 },
  eyebrow: { color: colors.muted, fontSize: 9, lineHeight: 14, fontWeight: '800', letterSpacing: 1.15 },
  iconButton: { width: 42, height: 42, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  iconButtonCompact: { width: 36, height: 36 },
  iconButtonOutlined: { borderWidth: 1, borderColor: colors.surface },
  categoryScroller: { marginHorizontal: -18 },
  categoryRow: { gap: 8, paddingHorizontal: 18, paddingVertical: 2 },
  chip: { minHeight: 34, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center', borderRadius: 99, backgroundColor: colors.surface },
  chipSelected: { backgroundColor: colors.white },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  chipTextSelected: { color: colors.background },
  sectionBlock: { gap: 14 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sectionTitle: { marginTop: 4, color: colors.white, fontSize: 17, fontWeight: '700', letterSpacing: -0.4 },
  subtleAction: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  subtleLink: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  recentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  recentItem: { width: '48%', minHeight: 58, padding: 6, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, backgroundColor: colors.surface },
  albumArt: { overflow: 'hidden', flexShrink: 0, borderRadius: 9, backgroundColor: colors.surface },
  albumImage: { width: '100%', height: '100%' },
  artOne: { opacity: 0.78 },
  artTwo: { opacity: 0.88 },
  artThree: { opacity: 0.68 },
  trackCopy: { minWidth: 0, flex: 1, gap: 3 },
  trackTitle: { color: colors.white, fontSize: 12, fontWeight: '700' },
  trackSubtitle: { color: colors.muted, fontSize: 10, lineHeight: 14 },
  featureCard: { minHeight: 205, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.surface, borderRadius: 19, backgroundColor: colors.surface },
  featureCopy: { zIndex: 1, width: '67%', paddingLeft: 16, paddingVertical: 16, alignItems: 'flex-start' },
  eyebrowLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  featureTitle: { marginTop: 9, color: colors.white, fontSize: 25, lineHeight: 27, fontWeight: '800', letterSpacing: -1 },
  featureDescription: { maxWidth: 175, marginTop: 7, marginBottom: 12, color: colors.muted, fontSize: 10, lineHeight: 15 },
  featureArt: { position: 'absolute', right: -15, width: '43%', height: '88%', borderRadius: 14, transform: [{ rotate: '5deg' }] },
  primaryButton: { minHeight: 38, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 99, backgroundColor: colors.blue },
  buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  primaryButtonText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  secondaryButton: { alignSelf: 'center', paddingHorizontal: 18, borderWidth: 1, borderColor: colors.surface, backgroundColor: colors.surface },
  releaseRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 2 },
  trackMain: { minWidth: 0, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  playerScreen: { flex: 1, gap: 12 },
  playerToolbar: { marginTop: -8, marginHorizontal: -8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroArtButton: { maxWidth: '100%', alignSelf: 'center', overflow: 'hidden', borderRadius: 14, backgroundColor: colors.surface },
  heroArt: { width: '100%', height: '100%' },
  editHint: { position: 'absolute', right: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.25)', borderRadius: 99, backgroundColor: 'rgba(13, 13, 17, 0.87)' },
  editHintText: { color: colors.white, fontSize: 10, fontWeight: '600' },
  nowPlayingInfo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  nowPlayingTitle: { color: colors.white, fontSize: 21, fontWeight: '800', letterSpacing: -0.7 },
  nowPlayingSubtitle: { marginTop: 5, color: colors.muted, fontSize: 12 },
  scrubberWrap: { marginTop: 1 },
  progressSlider: { height: 26, marginHorizontal: -5 },
  timeRow: { marginTop: 8, flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { color: colors.muted, fontSize: 9, fontVariant: ['tabular-nums'] },
  playbackControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 1 },
  playCircle: { width: 62, height: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 40, backgroundColor: colors.blue },
  playerFooter: { marginTop: 'auto', paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.surface },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  footerText: { color: colors.muted, fontSize: 10 },
  footerTextBright: { color: colors.white, fontSize: 10 },
  queueScreen: { flex: 1, gap: 19 },
  pageTitleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  pageTitle: { marginTop: 5, color: colors.white, fontSize: 23, lineHeight: 29, fontWeight: '800', letterSpacing: -0.8 },
  queueSummary: { minHeight: 62, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderColor: colors.surface, borderRadius: 14, backgroundColor: colors.surface },
  queueSummaryText: { minWidth: 0, flex: 1 },
  queueTabScroller: { maxHeight: 38, flexGrow: 0, borderBottomWidth: 1, borderBottomColor: colors.surface },
  queueTabs: { gap: 17 },
  queueTab: { minHeight: 37, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  queueTabActive: { borderBottomColor: colors.blue },
  queueTabText: { color: colors.muted, fontSize: 10, fontWeight: '600' },
  queueTabTextActive: { color: colors.white },
  queueLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  queueRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 3 },
  queueTrack: { minWidth: 0, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 4 },
  queueNumber: { width: 22, color: colors.muted, textAlign: 'center', fontSize: 10 },
  currentTrack: { color: colors.blue },
  simpleScreen: { flex: 1, gap: 21, minHeight: 500 },
  simpleTitle: { marginTop: -12, color: colors.white, fontSize: 31, lineHeight: 37, fontWeight: '800', letterSpacing: -1.3 },
  searchField: { minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.surface, borderRadius: 99, backgroundColor: colors.surface },
  searchInput: { minWidth: 0, flex: 1, paddingVertical: 0, color: colors.white, fontSize: 12 },
  browseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  browseTile: { width: '48%', height: 105, padding: 13, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', borderWidth: 1, borderColor: colors.surface, borderRadius: 14, backgroundColor: colors.surface },
  browseTitle: { color: colors.white, fontSize: 14, fontWeight: '700' },
  libraryFilter: { minHeight: 36, paddingHorizontal: 12, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: colors.surface, borderRadius: 99, backgroundColor: colors.surface },
  libraryFilterText: { color: colors.white, fontSize: 11 },
  libraryItem: { minHeight: 68, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: 1, borderBottomColor: colors.surface },
  libraryIcon: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.surface, borderRadius: 11, backgroundColor: colors.surface },
  libraryCopy: { flex: 1, gap: 4 },
  editScreen: { flex: 1, gap: 17, minHeight: 640 },
  editCover: { width: 220, maxWidth: '68%', aspectRatio: 1, alignSelf: 'center', overflow: 'hidden', borderWidth: 1, borderColor: colors.surface, borderRadius: 12, backgroundColor: colors.surface },
  editCoverImage: { width: '100%', height: '100%' },
  editCoverLabel: { position: 'absolute', right: 9, bottom: 9, left: 9, minHeight: 35, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.25)', borderRadius: 99, backgroundColor: 'rgba(13, 13, 17, 0.87)' },
  helperText: { marginTop: -8, color: colors.muted, textAlign: 'center', fontSize: 10, lineHeight: 15 },
  metadataHeading: { paddingBottom: 8, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.surface },
  formField: { gap: 7 },
  formLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  formInput: { minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.surface, borderRadius: 11, backgroundColor: colors.surface, color: colors.white, fontSize: 13 },
  readOnlyInput: { color: colors.muted },
  removeFile: { marginTop: 2, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  removeFileText: { color: colors.muted, fontSize: 11 },
  toast: { alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: colors.surface, borderRadius: 99, backgroundColor: colors.surface, color: colors.white, fontSize: 11 },
  bottomDock: { backgroundColor: colors.background },
  miniPlayer: { minHeight: 58, marginHorizontal: 12, marginBottom: 0, padding: 6, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderColor: colors.surface, borderRadius: 15, backgroundColor: colors.surface },
  miniOpen: { minWidth: 0, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  miniTitle: { color: colors.white, fontSize: 11, fontWeight: '700' },
  miniSubtitle: { color: colors.muted, fontSize: 9 },
  miniPlay: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 99, backgroundColor: colors.white },
  miniProgress: { height: 2, marginHorizontal: 12, overflow: 'hidden', backgroundColor: colors.surface },
  miniProgressFill: { width: '38%', height: '100%', backgroundColor: colors.blue },
  bottomNav: { minHeight: 62, paddingTop: 7, paddingHorizontal: 5, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-around', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.surface },
  navItem: { minWidth: 60, paddingHorizontal: 4, paddingVertical: 2, alignItems: 'center', gap: 3 },
  navLabel: { color: colors.muted, fontSize: 9, fontWeight: '600' },
  navLabelActive: { color: colors.blue },
})
