# Backend Work Plan

## 🎯 Objetivo
Completar la arquitectura por capas (Domain + Application + Infrastructure) con implementaciones robustas, tests y optimizaciones para producción.

---

## 📦 Stack Tecnológico
- **Runtime**: TypeScript (same process as frontend)
- **Persistencia**: MMKV (primary) + AsyncStorage (fallback)
- **Audio**: react-native-track-player (native module)
- **Metadatos**: music-metadata (ID3, FLAC, MP4, etc.)
- **Filesystem**: expo-file-system
- **Notificaciones**: expo-notifications + Media Session API
- **Background**: expo-task-manager + expo-background-fetch

---

## 📋 Fases

### Fase 1: Domain Hardening (Semana 1)
- [ ] **Validaciones de Entidades**
  - [ ] Track: title required, duration > 0, artistIds no vacío
  - [ ] Album: title + artistId required, trackIds únicos
  - [ ] Playlist: name required, trackIds únicos, totalDuration consistente
  - [ ] Queue: currentIndex válido, items únicos por trackId
  - [ ] PlaybackState: position ≤ duration, volume 0-1, rate 0.5-2
- [ ] **Value Objects Completos**
  - [ ] `TrackId`, `ArtistId`, `AlbumId`, `PlaylistId`, `QueueId` - factory methods, equality
  - [ ] `Duration` - aritmética, formatting, parsing desde string
  - [ ] `AudioQuality` - codec detection, tier calculation, display name
  - [ ] `Artwork` - aspect ratio, placeholder detection, data URI support
- [ ] **Eventos de Dominio**
  - [ ] Payloads tipados para todos los eventos
  - [ ] Serialización JSON para persistencia/debug
  - [ ] Event sourcing opcional para auditoría

### Fase 2: Domain Services Completos (Semana 1-2)
- [ ] **PlaybackEngine** (`src/backend/domain/services/PlaybackEngine.ts`)
  - [ ] Crossfade entre tracks (configurable 0-12s)
  - [ ] Gapless playback (preload next track)
  - [ ] Volume normalization (ReplayGain / EBU R128)
  - [ ] Sleep timer (stop after X min)
  - [ ] Event emission: position, status, errors, completion
  - [ ] Manejo de errores: retry, skip corrupt, fallback stream
- [ ] **QueueManager** (`src/backend/domain/services/QueueManager.ts`)
  - [ ] Shuffle determinístico (seed basado en queueId)
  - [ ] Repeat modes: off, all, one
  - [ ] Autoplay: recomendaciones basadas en seed (último track, artista, género)
  - [ ] History límite (100 items), upcoming límite (50 items)
  - [ ] Persistencia automática en cada mutación
- [ ] **LibraryScanner** (`src/backend/domain/services/LibraryScanner.ts`)
  - [ ] Escaneo recursivo con worker thread (no bloquear UI)
  - [ ] Detección de cambios: mtime, size, hash (blake3)
  - [ ] Extracción artwork embebida + external (folder.jpg, cover.jpg)
  - [ ] Agrupación: artist → album → tracks
  - [ ] Deduplicación por hash de archivo
  - [ ] Progreso reportado via events
  - [ ] Cancelación graceful
- [ ] **RecommendationEngine** (`src/backend/domain/services/RecommendationEngine.ts`)
  - [ ] Collaborative filtering simple (co-occurrence en playlists)
  - [ ] Content-based: género, artista, año, audio features
  - [ ] Diversity factor (MMR - Maximal Marginal Relevance)
  - [ ] Seeds: track, artist, genre, playlist
  - [ ] Cache de recomendaciones (TTL 1 hora)
- [ ] **ArtworkExtractor** (`src/backend/domain/services/ArtworkExtractor.ts`)
  - [ ] Extracción de ID3v2 (APIC), MP4 (covr), FLAC (METADATA_BLOCK_PICTURE)
  - [ ] Redimensionamiento (max 1400x1400, WebP quality 85)
  - [ ] Cache por hash de artwork
  - [ ] Placeholder generation (color dominante + texto)

### Fase 3: Application Ports - Implementaciones Nativas (Semana 2)
- [ ] **AudioPlayerPort** → `TrackPlayerAdapter`
  - [ ] Setup audio session (category playback, mixWithOthers=false)
  - [ ] Load/play/pause/stop/seek/rate/volume/muted
  - [ ] Eventos: status, position, error, completion, buffering
  - [ ] Queue nativa (add/remove/reorder) para gapless
  - [ ] Media notifications (title, artist, artwork, actions)
  - [ ] Lock screen controls
  - [ ] Background playback keep-alive
  - [ ] Interruption handling (phone call, alarms, other audio)
- [ ] **StoragePort** → `MMKVStorage`
  - [ ] Namespacing por repositorio
  - [ ] Índices secundarios (artistId, albumId, genre, year)
  - [ ] Migración de esquema (versionado)
  - [ ] Backup/restore (export/import JSON)
  - [ ] TTL para cache (recomendaciones, artwork)
- [ ] **FileSystemPort** → `ExpoFileSystem`
  - [ ] Watchers para auto-scan (opcional)
  - [ ] Scoped directories (Music, Downloads, Documents)
  - [ ] Permisos runtime (Android 13+)
- [ ] **MetadataPort** → `ID3Parser`
  - [ ] Lectura: title, artist, album, year, genre, track/disc, artwork, lyrics, BPM, ReplayGain
  - [ ] Escritura: title, artist, album, year, genre, track/disc, artwork, lyrics, rating
  - [ ] Formatos: MP3, FLAC, M4A/AAC, OGG, OPUS, WAV, AIFF, MP4
  - [ ] Batch processing para scanner
- [ ] **NotificationPort** → `ExoNotifications`
  - [ ] Media notification persistente
  - [ ] Acciones: play/pause, next, prev, seek, close
  - [ ] MediaSession compat (Android) / NowPlayingInfo (iOS)
  - [ ] Canales de notificación (media, downloads, updates)
- [ ] **BackgroundTaskPort** → `ExpoBackgroundTask`
  - [ ] Library scan periódico (WiFi + charging)
  - [ ] Artwork generation en background
  - [ ] Sync con cloud (futuro)
  - [ ] Keep-alive para playback

### Fase 4: Repository Implementations (Semana 2-3)
- [ ] **MMKVTrackRepository**
  - [ ] Índices: artistId, albumId, genre, year, isFavorite, source
  - [ ] Full-text search básico (title + artist names)
  - [ ] Paginación eficiente (cursor-based)
  - [ ] Batch save/load
- [ ] **MMKVArtistRepository**
  - [ ] Índices: genre, name (sortName)
  - [ ] Track/album counts auto-maintained
- [ ] **MMKVAlbumRepository**
  - [ ] Índices: artistId, genre, year, isCompilation
  - [ ] TrackIds ordenados
- [ ] **MMKVPlaylistRepository**
  - [ ] Índices: ownerId, type, isPublic, sortOrder
  - [ ] Reorder optimizado (solo trackIds array)
- [ ] **MMKVQueueRepository**
  - [ ] Single current queue (key fijo)
  - [ ] Snapshots para undo (últimos 10 estados)
- [ ] **MMKVPlaybackRepository**
  - [ ] Estado mínimo para restore (trackId, position, volume, rate, shuffle, repeat)
- [ ] **MMKVPreferencesRepository**
  - [ ] Migración de versiones
  - [ ] Validación de valores

### Fase 5: Use Cases Completos (Semana 3)
- [ ] **Player Use Cases** (11)
  - [ ] PlayTrack (con contexto: playlist, album, artist, queue)
  - [ ] Pause/Resume/Stop/Seek/SetVolume/SetMuted/SetRate
  - [ ] PlayNext/PlayPrevious/TogglePlayPause
  - [ ] SleepTimer (start/cancel)
- [ ] **Queue Use Cases** (9)
  - [ ] AddToQueue (single + batch)
  - [ ] RemoveFromQueue / ClearQueue
  - [ ] SetCurrentIndex / ReorderQueue
  - [ ] SetShuffle / SetRepeatMode / SetAutoplay
  - [ ] GetCurrentQueue
- [ ] **Library Use Cases** (18)
  - [ ] ScanLibrary (paths, forceRescan, progress callback)
  - [ ] GetTracks/GetArtists/GetAlbums/GetPlaylists (filter, sort, pagination)
  - [ ] SearchLibrary (query, filter, pagination)
  - [ ] Create/Update/DeletePlaylist
  - [ ] AddToPlaylist/RemoveFromPlaylist/ReorderPlaylist
  - [ ] EditTrackMetadata (campos permitidos + validación)
  - [ ] GetById (Track, Artist, Album, Playlist)
  - [ ] GetFavorites / GetRecentTracks / GetTopTracks
  - [ ] GetRecommendations / GetSimilarTracks / GetArtistRadio / GetGenreRadio
- [ ] **Preferences Use Cases** (3)
  - [ ] GetPreferences / UpdatePreferences / ResetPreferences

### Fase 6: DI Container & Config (Semana 3)
- [ ] **Container** (`src/backend/di/container.ts`)
  - [ ] Singleton vs Transient registration
  - [ ] Circular dependency detection
  - [ ] Async resolution para init pesado
  - [ ] Scoped containers (testing)
- [ ] **Providers** (`src/backend/di/providers.ts`)
  - [ ] Factory functions con orden de dependencias
  - [ ] Config validation al registro
- [ ] **Config** (`src/backend/di/config.ts`)
  - [ ] Environment-based overrides (dev/staging/prod)
  - [ ] Feature flags (enableRecommendations, enableBackgroundScan, etc.)

### Fase 7: Testing & Quality (Semana 4)
- [ ] **Unit Tests** (Vitest)
  - [ ] Domain entities: 100% coverage
  - [ ] Value objects: 100% coverage
  - [ ] Domain services: 90%+ coverage
  - [ ] Use cases: 80%+ coverage (mock ports)
- [ ] **Integration Tests**
  - [ ] Repository implementations (MMKV real)
  - [ ] Scanner con archivos fixture
  - [ ] PlaybackEngine con TrackPlayer mock
- [ ] **Performance**
  - [ ] Benchmark: scan 10k tracks < 30s
  - [ ] Memory: < 100MB baseline
  - [ ] Startup: DI init < 500ms
- [ ] **Linting & Typecheck**
  - [ ] ESLint + TypeScript strict
  - [ ] No `any`, explicit returns

---

## 📁 Estructura Final Esperada
```
src/backend/
├── domain/
│   ├── entities/           # 7 (✓)
│   ├── value_objects/      # 8 (✓)
│   ├── repositories/       # 7 interfaces (✓)
│   ├── services/           # 5 (✓ base, necesita completar)
│   └── events/             # 25+ eventos (✓)
├── application/
│   ├── use-cases/          # 41 use cases (✓ base, necesita completar)
│   ├── ports/              # 6 interfaces (✓)
│   └── dto/                # DTOs para input/output
├── infrastructure/
│   ├── storage/            # MMKVStorage (✓ base)
│   ├── audio/              # TrackPlayerAdapter (✓ base)
│   ├── filesystem/         # ExpoFileSystem (✓ base)
│   ├── metadata/           # ID3Parser (✓ base)
│   ├── notifications/      # ExpoNotifications (✓ base)
│   ├── background/         # ExpoBackgroundTask (✓ base)
│   └── repositories/       # 7 MMKV impls (✓ base)
├── di/                     # Container, tokens, providers, config (✓ base)
├── events/                 # EventBus (✓)
└── tests/                  # Unit + integration
```

---

## ✅ Criterios de Aceptación
- [ ] Scan 5000 tracks local en < 15s (warm cache)
- [ ] Playback start < 500ms (local), < 2s (stream)
- [ ] Zero crashes en 24h stress test
- [ ] Background playback survive phone call + alarm
- [ ] MMKV storage < 50MB para 10k tracks
- [ ] TypeScript strict: 0 errors
- [ ] Test coverage > 80% domain/application