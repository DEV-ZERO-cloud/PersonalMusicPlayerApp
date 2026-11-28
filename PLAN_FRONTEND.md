# Frontend Work Plan

## 🎯 Objetivo
Construir la interfaz móvil completa (iOS/Android) usando React Native + Expo Router, consumiendo los use cases del backend mediante hooks personalizados.

---

## 📦 Stack Tecnológico
- **Framework**: Expo Router (file-based routing)
- **UI**: React Native + StyleSheet (o NativeWind para Tailwind)
- **Estado**: Hooks personalizados (usePlayer, useQueue, useLibrary, useSearch, usePreferences)
- **Navegación**: Tabs (4) + Modals (2) + Stack
- **Iconos**: @expo/vector-icons (Material Icons / Ionicons)
- **Fuentes**: Inter, Material Symbols (coincidiendo con diseño Stitch)

---

## 📋 Fases

### Fase 1: Foundation & Design System (Semana 1)
- [ ] **Design Tokens**: Extraer tokens de `Obsidian Kinetic` DESIGN.md a `src/frontend/constants/designTokens.ts`
  - Colores (surface, primary, on-surface, outline, etc.)
  - Tipografía (headline-xl, body-md, label-md, etc.)
  - Espaciado (gutter, margin, space-*)
  - Radius (sm, default, md, lg, xl, full)
- [ ] **Componentes Base UI** (`src/frontend/components/ui/`)
  - [ ] `Button.tsx` (primary, secondary, icon, pill)
  - [ ] `Input.tsx` (search, text, con clear button)
  - [ ] `Slider.tsx` (scrubber con thumb)
  - [ ] `Card.tsx` (track, album, playlist)
  - [ ] `Chip.tsx` / `Pill.tsx` (filter chips, mood pills)
  - [ ] `Avatar.tsx` (artwork con placeholder)
  - [ ] `Typography.tsx` (variantes de texto)
  - [ ] `Sheet.tsx` / `Modal.tsx` (bottom sheets)
  - [ ] `IconButton.tsx`
  - [ ] `Separator.tsx`
- [ ] **Theme Provider** (`src/frontend/context/ThemeContext.tsx`)
  - Dark mode por defecto (Obsidian Kinetic)
  - Soporte para light/system futuro

### Fase 2: Player Components (Semana 1-2)
- [ ] **MiniPlayer** (`src/frontend/components/player/MiniPlayer.tsx`)
  - Persistente en bottom (84px + safe area)
  - Artwork 40x40, title/artist marquee, play/pause, favorite, scrubber fino
  - Animación slide-up/down
- [ ] **NowPlaying Screen** (`src/app/(tabs)/now-playing.tsx` - ya existe, mejorar)
  - Hero artwork 320x320 con rounded-3xl
  - Track meta + favorite
  - Scrubber principal con thumb 12px→16px on drag
  - Controles: shuffle, prev, play/pause (72px), next, repeat
  - Bottom strip: audio output, lyrics, queue
- [ ] **PlaybackControls** component reutilizable
- [ ] **Scrubber** component reutilizable
- [ ] **AudioOutputSheet** (modal para selección de dispositivo)

### Fase 3: Home/Discovery (Semana 2)
- [ ] **MoodFilter** (`src/frontend/components/home/MoodFilter.tsx`)
  - Horizontal scrollable pills: All, Workout, Focus, Chill, Commute, Energy
  - Estado activo con primary color
- [ ] **Carousel** (`src/frontend/components/home/Carousel.tsx`)
  - Grid 2 cols (Jump Back In)
  - Horizontal rails (Heavy Rotation, New Releases)
  - Item: artwork, title, artist, play overlay on hover
- [ ] **TrackRow** (`src/frontend/components/home/TrackRow.tsx`)
  - Leading: artwork 44x44 o track number
  - Center: title + artist
  - Trailing: favorite, overflow menu
  - Highlight si playing (primary color)

### Fase 4: Search/Explore (Semana 2-3)
- [ ] **SearchHeader** (`src/frontend/components/search/SearchHeader.tsx`)
  - Search bar con mic, clear button
  - Placeholder "Artists, songs, podcasts, or genres"
- [ ] **RecentSearches** (`src/frontend/components/search/RecentSearches.tsx`)
  - Horizontal pills con history icon + dismiss
  - "Clear All" action
- [ ] **TrendingList** (`src/frontend/components/search/TrendingList.tsx`)
  - Numbered ranking (01, 02, 03...)
  - Artwork 48x48, title, artist, play count
  - Play overlay on press

### Fase 5: Library (Semana 3)
- [ ] **FilterChips** (`src/frontend/components/library/FilterChips.tsx`)
  - Playlists, Podcasts, Artists, Albums, Downloaded
  - Solo uno activo (bg-on-surface)
- [ ] **SearchBar** library-specific
- [ ] **SortButton** (Recents, Alphabetical, Creator)
- [ ] **PinnedCollection** (Liked Songs, Discover Weekly)
  - Bento grid 2 cols, 36px height
  - Artwork + play overlay
- [ ] **LibraryItem** (playlist/album/artist/podcast row)
  - Artwork 56x56 rounded-xl
  - Title + subtitle (type + owner)
  - Verified badge, overflow menu
- [ ] **CreatePlaylistFAB** (bottom right, "New Playlist")

### Fase 6: Queue/Up Next (Semana 3)
- [ ] **QueueHeader** (drag handle, title, clear, dismiss)
- [ ] **NowPlayingInQueue** (primer item con playing indicator)
- [ ] **QueueTabs** (Up Next, Autoplay, History)
- [ ] **QueueItem** con drag handle (reorder), favorite, track number
- [ ] **RecommendedStation** (toggle autoplay + add buttons)
- [ ] **BottomActions** (Add Audio File, Shuffle Queue)

### Fase 7: Edit Track Info (Semana 3-4)
- [ ] **ArtworkEditor** (replace, extract from file)
- [ ] **MetadataForm** (title, artists, album, genre, year, track/disc number)
- [ ] **GenreChips** (multi-select)
- [ ] **Toggles** (explicit, master)
- [ ] **DangerZone** (remove file)

### Fase 8: Polish & Integration (Semana 4)
- [ ] **Animaciones**: Reanimated 3 para transiciones fluidas
- [ ] **Gestos**: Pan para scrubber, drag para reorder queue, pull-to-refresh
- [ ] **Haptics**: Feedback táctil en botones, scrubber, pull-to-refresh
- [ ] **Safe Areas**: Top/bottom insets en todas las pantallas
- [ ] **Offline State**: Indicador, cache artwork
- [ ] **Error Boundaries**: Captura de errores por pantalla
- [ ] **Testing**: Unit tests hooks, component tests, E2E críticos

---

## 🎨 Referencia Visual (Stitch Screens)
| Screen | Archivo Stitch | Componentes Clave |
|--------|---------------|-------------------|
| Home | `home_discovery_feed/code.html` | MoodFilter, Carousel, TrackRow, MiniPlayer |
| Search | `search_explore/code.html` | SearchHeader, RecentSearches, TrendingList |
| Library | `your_library/code.html` | FilterChips, PinnedCollection, LibraryItem, FAB |
| Now Playing | `now_playing_player/code.html` | HeroArtwork, Scrubber, PlaybackControls, BottomStrip |
| Queue | `queue_up_next/code.html` | QueueHeader, QueueTabs, QueueItem, RecommendedStation |
| Edit Track | `edit_track_info/code.html` | ArtworkEditor, MetadataForm, Toggles |

---

## 📁 Estructura Final Esperada
```
src/frontend/
├── components/
│   ├── ui/                    # 10+ primitivas
│   ├── player/                # 5 componentes
│   ├── home/                  # 4 componentes
│   ├── search/                # 3 componentes
│   ├── library/               # 6 componentes
│   ├── queue/                 # 5 componentes
│   └── edit-track/            # 4 componentes
├── hooks/                     # 5 hooks (✓ done)
├── context/                   # ThemeContext, PlayerContext
├── constants/
│   └── designTokens.ts        # Tokens Obsidian Kinetic
├── utils/
│   ├── formatTime.ts
│   ├── formatDuration.ts
│   ├── haptics.ts
│   └── animations.ts
└── styles/
    └── globals.css            # CSS variables si NativeWind
```

---

## ✅ Criterios de Aceptación
- [ ] 60fps en todas las animaciones
- [ ] Mini-player nunca se oculta accidentalmente
- [ ] Scrubber responde <16ms al drag
- [ ] Artwork placeholders mientras carga
- [ ] Estados vacíos en todas las listas
- [ ] Accesibilidad: labels, roles, contrast ratios
- [ ] Orientación portrait only (mobile)
- [ ] Soporte iOS 15+ / Android 8+