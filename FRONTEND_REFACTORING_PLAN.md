# Frontend Refactoring Plan — PersonalMusicPlayerApp

**Timeline:** 3+ months (24 weeks)  
**Goal:** Transform monolithic `App.tsx` (831 lines) into a maintainable, testable, scalable architecture  
**Current Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion + Zustand (to be added)

---

## Executive Summary

The app is feature-complete but suffers from **architectural debt**: all global state, business logic, and UI composition live in a single `App.tsx` file. No state management, testing, or proper separation of concerns exist. This plan addresses that systematically across 7 phases.

---

## ✅ Completed Work (Week 1 - Foundation Setup)

### Folder Structure Created
Complete target directory structure implemented in `src/`:
- `ui/primitives/` — 20+ atomic components (Button, Card, Modal, Slider, etc.)
- `ui/compounds/Player|Queue|Playlist|Library/` — compound component patterns
- `ui/layout/` — Stack, Grid, Container, ScrollArea, Separator
- `components/` — Feature components organized by domain (top-bar, bottom-nav, etc.)
- `screens/` — Page components with subdirectories for decomposition
- `store/slices|selectors|middleware/` — Zustand store structure
- `hooks/`, `context/` — Custom hooks & React Context providers
- `repositories/interfaces|local-storage|indexed-db/` — Data layer
- `schemas/`, `migrations/` — Zod validation & migrations
- `audio/worklets/` — Audio engine + AudioWorklet
- `services/` — Business logic services
- `data/` — Constants (extracted from catalog.ts)
- `mocks/` — Mock data (tracks, playlists, queue, curated mixes)
- `types/`, `utils/`, `styles/`, `test/`, `e2e/` — Supporting folders

### Data Layer Extracted from `catalog.ts` (560 lines → organized modules)
| New File | Contents |
|----------|----------|
| `src/data/constants.ts` | BRAND_LOGO_URL, PROFILE_AVATAR_URL, STORAGE_KEYS, MOOD_FILTERS, GENRE_OPTIONS, AUDIO_DEVICES, ART |
| `src/mocks/tracks.ts` | INITIAL_TRACKS (14 tracks with full metadata) |
| `src/mocks/playlists.ts` | INITIAL_PLAYLISTS |
| `src/mocks/queue.ts` | INITIAL_UP_NEXT_IDS, INITIAL_AUTOPLAY_IDS, INITIAL_HISTORY_IDS |
| `src/mocks/curated-mixes.ts` | CURATED_MIXES (16 mixes across 3 sections) |
| `src/data/catalog.ts` | Backward-compatible re-exports |

### Configuration Updates
- **`vite.config.ts`** — Path aliases for all new folders (`@ui/*`, `@components/*`, `@screens/*`, `@store/*`, `@hooks/*`, `@context/*`, `@repositories/*`, `@schemas/*`, `@migrations/*`, `@audio/*`, `@services/*`, `@data/*`, `@mocks/*`, `@types/*`, `@utils/*`, `@styles/*`, `@test/*`, `@e2e/*`)
- **`tsconfig.json`** — Strict mode enabled (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noFallthroughCasesInSwitch`) — reveals pre-existing type issues to fix in Phase 1.4
- **Build verified** — `npm run build` passes (12.96s, 342KB JS gzipped)

---

## Phase 1: Foundation & Architecture (Weeks 1-4)

### 1.1 State Management — Zustand
- **Why Zustand:** Lightweight (~1KB), TypeScript-first, no providers, mutable API fits audio engine patterns
- **Store Slices:**
  - `playback` — currentTrack, isPlaying, currentSeconds, volume, mute, repeatMode, shuffle
  - `queue` — upNextIds, autoplayIds, historyIds, autoplayEnabled
  - `library` — tracks, playlists, favorites, localFiles
  - `ui` — activeTab, overlayScreen, activeQueueTab, activeMood, toasts, modals
  - `audio` — activeDevice, audioEngine status
- **Migration Strategy:** Incremental — one slice at a time, keeping `App.tsx` working

### 1.2 Custom Hooks Layer
Extract business logic from components into reusable hooks:
```typescript
// src/hooks/
usePlayback()       // play, pause, next, prev, seek, toggleShuffle, cycleRepeat
useQueue()          // addToQueue, reorder, clear, shuffle, saveAsPlaylist
useLibrary()        // addTrack, removeTrack, toggleFavorite, importFile
usePlaylists()      // create, update, delete, addTrack, reorderTracks
useAudioEngine()    // startTrack, setPlaying, seek, setMuted, getMuted
```

### 1.3 Context Providers
Replace prop drilling with typed contexts (backed by Zustand):
```typescript
// src/context/
PlaybackProvider    // exposes usePlayback()
QueueProvider       // exposes useQueue()
LibraryProvider     // exposes useLibrary()
PlaylistProvider    // exposes usePlaylists()
```

### 1.4 TypeScript Strictness
**✅ Enabled** in `tsconfig.json`. Pre-existing errors in `App.tsx` and `PlaylistGrid.tsx` to fix incrementally.

### Deliverables
- [x] Folder structure created
- [x] Data/mocks extracted from catalog.ts
- [x] Path aliases configured
- [x] TypeScript strict mode enabled
- [ ] `App.tsx` < 100 lines (only composition)
- [ ] Zero `useState` in `App.tsx`
- [ ] All state in Zustand store
- [ ] Zero prop drilling beyond 1 level
- [ ] TypeScript strict mode passing (fix existing errors)

---

## Phase 2: Component Architecture (Weeks 5-8)

### 2.1 Component Decomposition
Split monolithic screens into presentational + container components:

| Screen | Current Lines | Target Components |
|--------|--------------|-------------------|
| `NowPlayingScreen` | 507 | `NowPlayingArtwork`, `NowPlayingControls`, `NowPlayingLyrics`, `NowPlayingDevicePicker`, `NowPlayingMeta` |
| `QueueScreen` | 491 | `QueueHeader`, `QueueTabs`, `QueueList`, `QueueItem`, `QueueEmptyState`, `QueueRecommendedStation`, `QueueActions` |
| `LibraryScreen` | 261 | `LibraryHeader`, `LibraryFilters`, `LibraryTrackList`, `LibraryTrackItem`, `LibraryEmptyState`, `PlaylistGrid` (existing) |
| `HomeScreen` | 415 | `MoodFilterBar`, `JumpBackInSection`, `MadeForYouCarousel`, `HeavyRotationStrip`, `NewReleasesSection` |

### 2.2 Design System / UI Primitives
Create `src/ui/` with consistent API:

```typescript
// Primitives
Button, IconButton, Slider, Card, Modal, Sheet, Toast, Avatar, Badge, ProgressBar, Divider
Typography: Heading, Body, Caption, Label
Form: Input, Textarea, Select, Checkbox, Switch, RadioGroup
Layout: Stack, Grid, Container, ScrollArea, Separator
Feedback: Spinner, Skeleton, Alert, Tooltip, Popover
```

**Pattern:** Compound components for complex UI:
```tsx
<Queue.List>
  <Queue.Item track={track} index={0} />
  <Queue.Item track={track} index={1} />
</Queue.List>

<Player.Controls>
  <Player.Controls.Prev />
  <Player.Controls.PlayPause />
  <Player.Controls.Next />
</Player.Controls>
```

### 2.3 Storybook Setup
- Document all primitives with stories
- Visual regression testing via Chromatic
- Design token extraction (colors, spacing, radii)

### 2.4 Accessibility Audit
- Run `axe-core` in CI
- Focus management for modals/sheets
- Keyboard navigation for all interactive elements
- ARIA labels, roles, live regions
- Screen reader testing (NVDA/VoiceOver)

### Deliverables
- [ ] `src/ui/` component library with 20+ primitives
- [ ] Storybook with all components documented
- [ ] All screens use primitives (no inline Tailwind for repeated patterns)
- [ ] axe-core CI passing
- [ ] Keyboard-navigable entire app

---

## Phase 3: Data Layer & Persistence (Weeks 9-12)

### 3.1 Repository Pattern
```typescript
// src/repositories/
interface TrackRepository {
  getAll(): Promise<Track[]>
  getById(id: string): Promise<Track | null>
  save(track: Track): Promise<void>
  delete(id: string): Promise<void>
  importFile(file: File): Promise<Track>
}

interface PlaylistRepository {
  getAll(): Promise<UserPlaylist[]>
  getById(id: string): Promise<UserPlaylist | null>
  create(playlist: UserPlaylist): Promise<void>
  update(id: string, updates: Partial<UserPlaylist>): Promise<void>
  delete(id: string): Promise<void>
}
```

**Implementations:** `LocalStorageTrackRepository`, `IndexedDBTrackRepository` (swap via DI)

### 3.2 Offline-First Sync
- Workbox `backgroundSync` for mutations (playlist edits, favorites, imports)
- Queue failed requests in IndexedDB, replay on reconnect
- Optimistic UI updates with rollback on failure

### 3.3 Data Validation
```typescript
// src/schemas/
import { z } from 'zod'

export const TrackSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  artist: z.string().min(1),
  // ... all fields
})

export const PlaylistSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  trackIds: z.array(z.string()),
  // ...
})
```
Validate on load/save, surface friendly errors.

### 3.4 Migration Strategy
```typescript
// src/migrations/
const migrations = {
  1: (data) => ({ ...data, version: 1 }),
  2: (data) => ({ ...data, tracks: data.tracks.map(addMissingFields) }),
  // ...
}
```
Run on app startup, backup before migrate.

### Deliverables
- [ ] Repository interfaces + 2 implementations (localStorage, IndexedDB)
- [ ] Offline mutation queue with background sync
- [ ] Zod schemas for all data shapes
- [ ] Versioned migration system with tests
- [ ] Zero data loss on schema changes

---

## Phase 4: Audio Engine & Playback (Weeks 13-16)

### 4.1 Audio Engine Refactor
Split `ResonanceAudioEngine` into focused classes:

```typescript
// src/audio/
class AudioContextManager   // singleton, lifecycle (suspend/resume), permissions
class FileAudioPlayer       // HTMLAudioElement wrapper, metadata, seeking
class SynthAudioPlayer      // Web Audio API synth, moved to AudioWorklet
class AudioRouter           // decides file vs synth, crossfade, gapless
class MediaSessionBridge    // navigator.mediaSession integration
```

### 4.2 Media Session API
```typescript
navigator.mediaSession.setActionHandler('play', () => playback.play())
navigator.mediaSession.setActionHandler('pause', () => playback.pause())
navigator.mediaSession.setActionHandler('previoustrack', () => playback.prev())
navigator.mediaSession.setActionHandler('nexttrack', () => playback.next())
navigator.mediaSession.setActionHandler('seekto', (details) => playback.seek(details.seekTime))
```
Update metadata on track change: artwork, title, artist, album, duration.

### 4.3 Audio Worklet
Move synth to `AudioWorkletProcessor` for off-main-thread processing:
```javascript
// src/audio/worklets/synth-processor.js
class SynthProcessor extends AudioWorkletProcessor {
  process(inputs, outputs, parameters) {
    // generate triangle + sine + LFO modulation
    return true
  }
}
registerProcessor('synth-processor', SynthProcessor)
```
Benefits: zero jitter, survives main thread blocking, lower latency.

### 4.4 Crossfade / Gapless
- Crossfade: 2-3s overlap between tracks (configurable)
- Gapless: preload next track, schedule seamless transition for album playback
- Use `AudioParam` scheduling for smooth gain ramps

### Deliverables
- [ ] Modular audio engine with clear separation of concerns
- [ ] Media Session API integration (lock screen controls, headphones)
- [ ] Synth running in AudioWorklet
- [ ] Crossfade + gapless playback
- [ ] Background audio on mobile (tested)

---

## Phase 5: Testing & Quality (Weeks 17-20)

### 5.1 Unit Tests (Vitest + React Testing Library)
**Target: 80% coverage**

| Module | Coverage Focus |
|--------|----------------|
| `store/` | All slice reducers, actions, selectors |
| `hooks/` | `usePlayback`, `useQueue`, `useLibrary`, `usePlaylists` |
| `utils/` | `formatTime`, `audioEngine` helpers |
| `repositories/` | CRUD operations, migration logic |
| `schemas/` | Validation success/failure cases |

```typescript
// Example: store/playback.test.ts
describe('playback slice', () => {
  it('should play next track from upNext', () => {
    const { getState, setState } = usePlaybackStore.getState()
    setState({ upNextIds: ['track-2', 'track-3'], currentTrackId: 'track-1' })
    getState().handleNext()
    expect(getState().currentTrackId).toBe('track-2')
    expect(getState().upNextIds).toEqual(['track-3'])
  })
})
```

### 5.2 Integration Tests
Test user flows with real store + mocked repositories:
- Play track → add to queue → create playlist → edit metadata → import file
- Queue reorder → save as playlist → play playlist
- Mood filter → play mix → verify queue population
- Offline: edit playlist → reconnect → verify sync

### 5.3 E2E Tests (Playwright)
**Critical Paths:**
1. **PWA Install** → offline launch → play cached track
2. **Queue Management** → drag reorder → shuffle → clear → save as playlist
3. **Library** → import audio file → edit metadata → add to playlist
4. **Playback** → next/prev → seek → repeat modes → device switch
5. **Navigation** → all tabs → overlays → modals → keyboard only

```typescript
// e2e/queue.spec.ts
test('drag to reorder queue', async ({ page }) => {
  await page.goto('/')
  await page.click('[data-testid="open-queue"]')
  await page.dragAndDrop('[data-testid="queue-item-0"]', '[data-testid="queue-item-2"]')
  await expect(page.locator('[data-testid="queue-item-0"]')).toContainText('Track 3')
})
```

### 5.4 Visual Regression (Chromatic)
- All UI primitives in Storybook
- Auto-generate snapshots on PR
- Review visual changes before merge

### 5.5 CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/ci.yml
jobs:
  lint:        # eslint + prettier
  typecheck:   # tsc --noEmit
  unit:        # vitest --coverage
  integration: # vitest --config integration
  e2e:         # playwright test
  build:       # vite build
  preview:     # deploy to preview URL
```

### Deliverables
- [ ] Vitest + RTL configured, 80%+ coverage
- [ ] Playwright E2E for 5+ critical flows
- [ ] Chromatic visual regression on all primitives
- [ ] Green CI on every PR (required checks)
- [ ] Automated preview deployments

---

## Phase 6: Performance & Polish (Weeks 21-24)

### 6.1 Bundle Optimization
- Route-level code splitting: `React.lazy` + `Suspense` for each screen
- Analyze with `vite-bundle-analyzer` / `rollup-plugin-visualizer`
- **Targets:** Initial JS < 150KB gzipped, total < 400KB

```tsx
// App.tsx
const HomeScreen = lazy(() => import('./screens/HomeScreen'))
const LibraryScreen = lazy(() => import('./screens/LibraryScreen'))
// ...
```

### 6.2 Virtualization
`react-window` for long lists:
- Library tracks (1000+)
- Queue history (unbounded)
- Search results
- Playlist track lists

### 6.3 Image Optimization
- Responsive `<picture>` with WebP/AVIF + JPEG fallback
- Lazy loading via `IntersectionObserver` (native `loading="lazy"`)
- Blur placeholders (LQIP) via `ResonanceImage` component
- Preload current/next track artwork

### 6.4 Animations (Framer Motion)
- **Shared Element Transition:** MiniPlayer artwork → NowPlaying artwork
- **Layout Animations:** Queue reorder, playlist grid, modal enter/exit
- **Micro-interactions:** Button press, slider drag, tab switch
- **Reduced Motion:** Respect `prefers-reduced-motion`

```tsx
// Shared layout ID for Magic Motion
<motion.img layoutId="track-artwork" src={track.artworkUrl} />
```

### 6.5 PWA Enhancement
- **Periodic Background Sync:** Check for new releases daily
- **Push Notifications:** New release from followed artists (requires backend)
- **Badge API:** Show queue count on app icon
- **Shortcuts:** Already configured in manifest (Home, Playing, Library)
- **App Shortcuts:** Quick actions from home screen long-press

### Deliverables
- [ ] Lighthouse 95+ (Performance, Accessibility, Best Practices, SEO, PWA)
- [ ] 60fps all animations (verified via Performance tab)
- [ ] Initial load < 2s on 3G
- [ ] Bundle size targets met
- [ ] PWA installable, works offline

---

## Phase 7: New Features (Post-Refactor, Ongoing)

| Feature | Priority | Dependencies |
|---------|----------|--------------|
| **Real Backend API** (replace mock catalog) | High | Phase 3 repositories |
| **User Accounts & Sync** | High | Backend API |
| **Collaborative Playlists** | Medium | Accounts + Backend |
| **Smart Shuffle / ML Recommendations** | Medium | Backend + listening history |
| **Lyrics Sync Editor** | Low | EditTrackScreen |
| **Equalizer / DSP Presets** | Low | AudioWorklet |
| **Social: Follows, Activity Feed** | Low | Accounts + Backend |
| **Multi-Device Sync** | High | Accounts + Backend |

---

## Risk Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Breaking changes during Phase 1-2 | High | High | Feature flags; run old/new side-by-side; incremental migration per slice |
| Audio engine regression | Medium | Critical | Comprehensive AudioWorklet tests; manual QA checklist per release |
| IndexedDB migration data loss | Low | Critical | Automated migration tests with fixtures; backup/export before migrate |
| Scope creep | High | Medium | Freeze feature work during Phases 1-5; only bug fixes |
| Performance regression | Medium | High | Lighthouse CI in PR checks; bundle size budgets |

---

## Team Structure Suggestion

| Role | Focus Areas |
|------|-------------|
| **Lead Frontend** | Architecture, state management, audio engine, code review |
| **UI Engineer** | Component library, design system, accessibility, animations |
| **Full-stack Engineer** | Data layer, IndexedDB, PWA, backend integration, testing |
| **QA/Automation** | Test infrastructure, E2E, visual regression, release validation |

---

## Immediate Next Steps (Week 1 - Continuing)

### Day 1-2: Zustand + Store Structure
```bash
npm install zustand
```
Create slices in `src/store/slices/`: `playback.ts`, `queue.ts`, `library.ts`, `ui.ts`, `playlists.ts`

### Day 3: Extract `usePlayback` Hook
Largest slice — move `handleNext`, `handlePrev`, `handleTogglePlay`, `playTrackById` to hook backed by store

### Day 4: Create Context Providers
`src/context/PlaybackProvider.tsx`, `QueueProvider.tsx`, `LibraryProvider.tsx`, `PlaylistProvider.tsx`

### Day 5: Fix TypeScript Strict Errors
Address pre-existing errors in `App.tsx` and `PlaylistGrid.tsx` revealed by strict mode

---

## Decision Points (Need Your Input)

### 1. State Management: Zustand vs Redux Toolkit vs Jotai?
- **Zustand** (recommended): Minimal, no providers, great TS, mutable fits audio
- **Redux Toolkit:** More boilerplate, DevTools, opinionated patterns
- **Jotai:** Atomic, great for derived state, learning curve

### 2. Backend Timeline?
- If API arrives in 2 months → Phase 3 prioritize repository *interfaces* over IndexedDB implementation
- If API is 6+ months → Full IndexedDB + offline-first now

### 3. Design System: Build vs Adopt?
- **Build from scratch** (current): Full control, matches custom design, more work
- **Radix UI + Tailwind:** Accessible primitives, faster, less unique
- **shadcn/ui:** Copy-paste components, customizable, popular

### 4. Audio Worklet Priority?
- If synth is core differentiator → Move Phase 4 to Weeks 5-8 (before component decomposition)
- If file playback is primary → Keep as planned

---

## Appendix: Current File Map (Updated)

```
src/
├── app.tsx                      # ~50 lines - only providers + routing (TARGET)
├── main.tsx                     # unchanged
├── index.css                    # global styles + CSS variables
├── routes.tsx                   # route definitions + lazy loading (to create)
│
├── ui/                          # DESIGN SYSTEM PRIMITIVES
│   ├── primitives/              # atomic components (20+)
│   ├── compounds/               # compound patterns
│   │   ├── Player/
│   │   ├── Queue/
│   │   ├── Playlist/
│   │   └── Library/
│   ├── layout/                  # layout primitives
│   └── index.ts
│
├── components/                  # FEATURE COMPONENTS
│   ├── top-bar/
│   ├── bottom-nav/
│   ├── mini-player-dock/
│   ├── profile-modal/
│   ├── create-playlist-modal/
│   ├── add-to-playlist-sheet/
│   ├── resonance-image/
│   └── index.ts
│
├── screens/                     # PAGE COMPONENTS
│   ├── home/
│   │   ├── sections/
│   │   └── index.ts
│   ├── search/
│   ├── library/
│   ├── now-playing/
│   ├── queue/
│   ├── playlist-detail/
│   ├── edit-track/
│   └── index.ts
│
├── store/                       # ZUSTAND STATE (Phase 1)
│   ├── slices/
│   ├── selectors/
│   ├── middleware/
│   └── index.ts
│
├── hooks/                       # CUSTOM HOOKS (Phase 1)
│   ├── usePlayback.ts
│   ├── useQueue.ts
│   ├── useLibrary.ts
│   ├── usePlaylists.ts
│   ├── useAudioEngine.ts
│   └── index.ts
│
├── context/                     # REACT CONTEXT PROVIDERS (Phase 1)
│   ├── PlaybackProvider.tsx
│   ├── QueueProvider.tsx
│   ├── LibraryProvider.tsx
│   ├── PlaylistProvider.tsx
│   └── index.ts
│
├── repositories/                # DATA LAYER (Phase 3)
│   ├── interfaces/
│   ├── local-storage/
│   ├── indexed-db/
│   ├── factory.ts
│   └── index.ts
│
├── schemas/                     # ZOD VALIDATION (Phase 3)
│   ├── track.ts
│   ├── playlist.ts
│   ├── queue.ts
│   └── index.ts
│
├── migrations/                  # DATA MIGRATIONS (Phase 3)
│   ├── v1-to-v2.ts
│   ├── runner.ts
│   └── index.ts
│
├── audio/                       # AUDIO ENGINE (Phase 4)
│   ├── AudioContextManager.ts
│   ├── FileAudioPlayer.ts
│   ├── SynthAudioPlayer.ts
│   ├── AudioRouter.ts
│   ├── MediaSessionBridge.ts
│   ├── worklets/
│   ├── types.ts
│   └── index.ts
│
├── services/                    # BUSINESS LOGIC SERVICES
│   ├── playback-service.ts
│   ├── queue-service.ts
│   ├── playlist-service.ts
│   ├── library-service.ts
│   └── index.ts
│
├── data/                        # CONSTANTS
│   ├── constants.ts             # BRAND_LOGO_URL, STORAGE_KEYS, MOOD_FILTERS, etc.
│   └── index.ts
│
├── mocks/                       # MOCK DATA
│   ├── tracks.ts                # INITIAL_TRACKS (14 tracks)
│   ├── playlists.ts             # INITIAL_PLAYLISTS
│   ├── queue.ts                 # INITIAL_UP_NEXT_IDS, etc.
│   ├── curated-mixes.ts         # CURATED_MIXES (16 mixes)
│   └── index.ts
│
├── types/                       # TYPES
│   ├── music.ts                 # existing
│   ├── store.ts                 # store state types (to add)
│   ├── audio.ts                 # audio engine types (to add)
│   ├── repositories.ts          # repository interfaces (to add)
│   └── index.ts
│
├── utils/                       # PURE UTILITIES
│   ├── formatTime.ts            # existing
│   ├── date.ts                  # date formatting (to add)
│   ├── string.ts                # string helpers (to add)
│   ├── array.ts                 # array helpers (to add)
│   ├── object.ts                # object helpers (to add)
│   ├── validation.ts            # zod helpers (to add)
│   └── index.ts
│
├── styles/                      # STYLES
│   ├── globals.css              # global styles
│   ├── variables.css            # CSS custom properties
│   ├── animations.css           # keyframes, transitions
│   └── index.ts
│
├── test/                        # TEST UTILITIES (Phase 5)
│   ├── setup.ts                 # vitest setup
│   ├── render.tsx               # custom render with providers
│   ├── mocks/
│   └── factories/
│
└── e2e/                         # PLAYWRIGHT TESTS (Phase 5)
    ├── fixtures/
    ├── pages/
    ├── specs/
    └── utils/
```

---

## Tracking

| Phase | Status | Start Date | End Date | Notes |
|-------|--------|------------|----------|-------|
| 1. Foundation | 🟡 In Progress | 2026-12-10 | | Folder structure ✅, Data extracted ✅, Config ✅, TS strict ✅ |
| 2. Components | ⬜ Not Started | | | |
| 3. Data Layer | ⬜ Not Started | | | |
| 4. Audio Engine | ⬜ Not Started | | | |
| 5. Testing | ⬜ Not Started | | | |
| 6. Performance | ⬜ Not Started | | | |
| 7. Features | ⬜ Not Started | | | Ongoing |

---

*Generated: 2026-12-10*  
*Updated: 2026-12-10 (Week 1 foundation complete)*  
*Update this document as phases complete and decisions are made.*