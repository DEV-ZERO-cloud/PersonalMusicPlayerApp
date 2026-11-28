# Rest of Project Work Plan

## 🎯 Objetivo
Todo lo que no es frontend ni backend core: infraestructura, DevOps, testing, documentación, assets, release, mantenimiento.

---

## 📋 Áreas

### 1. Infraestructura & DevOps

#### CI/CD Pipeline
- [ ] **GitHub Actions** (`.github/workflows/`)
  - [ ] `ci.yml`: lint + typecheck + test en cada PR
  - [ ] `build-android.yml`: EAS Build preview APK/AAB
  - [ ] `build-ios.yml`: EAS Build preview IPA/TestFlight
  - [ ] `release.yml`: EAS Build production + submit to stores
- [ ] **EAS Configuration** (`eas.json`)
  - [ ] Profiles: development, preview, production
  - [ ] Auto-increment build numbers
  - [ ] Secrets: API keys, keystore, provisioning profiles
- [ ] **Code Quality Gates**
  - [ ] ESLint + Prettier (pre-commit husky)
  - [ ] TypeScript strict (no emit)
  - [ ] Test coverage threshold (80% domain, 70% app)
  - [ ] Bundle size check (< 50MB JS bundle)

#### Dependency Management
- [ ] **Package.json** - Version pinning, overrides para vulnerabilidades
- [ ] **Renovate/Dependabot** - Auto PRs para updates
- [ ] **License Check** - `license-checker` en CI

### 2. Testing Strategy

#### Unit Tests (Vitest)
- [ ] **Domain Layer** (target: 100%)
  - Entities: constructors, mutators, equality, DTOs
  - Value Objects: factory, validation, arithmetic, formatting
  - Domain Services: PlaybackEngine, QueueManager, LibraryScanner, RecommendationEngine, ArtworkExtractor
- [ ] **Application Layer** (target: 80%)
  - Use Cases: happy path, edge cases, error handling
  - Mock ports con `vi.fn()`

#### Integration Tests
- [ ] **Repository Implementations**
  - CRUD + índices + pagination + search
  - Persistencia real MMKV (en memory adapter para tests)
- [ ] **Infrastructure Adapters**
  - TrackPlayerAdapter con mock nativo
  - ID3Parser con fixture files (MP3, FLAC, M4A)
  - LibraryScanner con directorio temporal

#### E2E Tests (Detox)
- [ ] **Critical Flows**
  - [ ] Cold start → Home loads → Play track → Miniplayer visible
  - [ ] Search → Type query → Results → Play from results
  - [ ] Library → Filter Playlists → Open → Play first track
  - [ ] Now Playing → Scrub → Queue → Reorder → Play next
  - [ ] Background: Play → Home → Lock screen → Controls work
  - [ ] Offline: Play cached → Airplane mode → Still plays

#### Performance Tests
- [ ] **Benchmarks** (scripts/benchmarks/)
  - [ ] Startup time (cold/warm)
  - [ ] Library scan (1k, 5k, 10k tracks)
  - [ ] Search latency (local DB)
  - [ ] Memory profile (heap snapshots)
  - [ ] Bundle size analysis

### 3. Assets & Design

#### App Assets
- [ ] **Icons** (`assets/`)
  - [ ] `icon.png` (1024x1024) - App store
  - [ ] `adaptive-icon.png` (foreground) - Android
  - [ ] `splash.png` - Launch screen
  - [ ] `favicon.png` - Web
- [ ] **Fonts** (`assets/fonts/`)
  - [ ] Inter (Regular, Medium, SemiBold, Bold, ExtraBold, Black)
  - [ ] Material Symbols Outlined (variable font)
- [ ] **Placeholders**
  - [ ] Artwork placeholder (svg generado por color dominante)
  - [ ] Artist/Album/Playlist placeholders
  - [ ] Empty state illustrations

#### Design System Documentation
- [ ] **Storybook** (opcional) - Componentes UI documentados
- [ ] **Design Tokens Export** - JSON/TS para sincronía con Stitch
- [ ] **Component Inventory** - Props, variants, states

### 4. Documentation

#### Technical Docs (`docs/`)
- [ ] `ARCHITECTURE.md` - Diagrama capas, flujo datos, decisiones
- [ ] `DOMAIN_MODEL.md` - Entidades, VOs, agregados, eventos
- [ ] `API_REFERENCE.md` - Use cases, ports, repositories
- [ ] `INFRASTRUCTURE.md` - MMKV schema, TrackPlayer config, permissions
- [ ] `TESTING.md` - Cómo correr tests, mocks, fixtures
- [ ] `DEPLOYMENT.md` - EAS, stores, versioning, rollback
- [ ] `CONTRIBUTING.md` - Branching, commits, PR template, code style

#### User Docs
- [ ] `README.md` - Overview, quick start, scripts
- [ ] `CHANGELOG.md` - Keep a changelog format
- [ ] `FAQ.md` - Preguntas frecuentes

#### Developer Onboarding
- [ ] `SETUP.md` - Requisitos, instalación, first run
- [ ] `DEBUGGING.md` - Flipper, React DevTools, logging, breakpoints
- [ ] `TROUBLESHOOTING.md` - Errores comunes y soluciones

### 5. Configuration & Environment

#### Environment Variables
- [ ] `.env.example` - Template
- [ ] `.env.development` - Local
- [ ] `.env.staging` - Preview
- [ ] `.env.production` - Prod (no commit)

#### App Config (`app.config.ts` / `app.json`)
- [ ] Dynamic config por environment
- [ ] Permissions iOS/Android explicadas
- [ ] Associated domains / Deep links
- [ ] Background modes (audio, fetch, processing)

### 6. Release Management

#### Versioning
- [ ] **Semantic Versioning** (MAJOR.MINOR.PATCH)
- [ ] **Conventional Commits** - feat/fix/docs/chore/refactor
- [ ] **Release Script** - Bump version, changelog, tag, build

#### Store Deployment
- [ ] **iOS App Store Connect**
  - [ ] App metadata (name, description, keywords, screenshots)
  - [ ] Privacy policy URL
  - [ ] Age rating
  - [ ] TestFlight beta testing
- [ ] **Google Play Console**
  - [ ] Store listing (ES, EN)
  - [ ] Content rating
  - [ ] Target API level
  - [ ] Internal/Closed/Open testing tracks

#### Rollout Strategy
- [ ] **Phased Rollout** (1% → 10% → 50% → 100%)
- [ ] **Feature Flags** - Remote config para kill switches
- [ ] **Crash Reporting** - Sentry / Bugsnag / Expo crash reports
- [ ] **Analytics** - Expo Analytics / Amplitude / Mixpanel (opt-in)

### 7. Monitoring & Observability

#### Error Tracking
- [ ] **Sentry** (o similar)
  - [ ] Source maps upload en CI
  - [ ] Alertas en crashes > 1% sessions
  - [ ] Breadcrumbs: navigation, user actions, playback events

#### Performance Monitoring
- [ ] **Expo Metrics** / Custom
  - [ ] App start time (TTI)
  - [ ] Screen load times
  - [ ] Playback start latency
  - [ ] Memory warnings

#### Logging
- [ ] **Structured Logging** (pino / console con niveles)
  - [ ] Debug: desarrollo
  - [ ] Info: eventos clave (play, scan complete)
  - [ ] Warn: recoverable errors
  - [ ] Error: crashes, data loss

### 8. Security & Privacy

#### Data Protection
- [ ] **Local-first** - Sin backend obligatorio
- [ ] **Encryption** - MMKV encryption (iOS Keychain / Android Keystore)
- [ ] **Permissions** - Mínimas necesarias, explicadas en UI
- [ ] **No Tracking** - Por defecto sin analytics, opt-in explícito

#### Code Security
- [ ] **Dependency Audit** - `npm audit` en CI
- [ ] **Secrets Scan** - `trufflehog` / `git-secrets` en pre-commit
- [ ] **Content Security** - No eval, no inline scripts (Expo default)

### 9. Accessibility (a11y)

- [ ] **Screen Readers** - VoiceOver / TalkBack labels en todos los controles
- [ ] **Contrast** - WCAG AA mínimo (4.5:1 texto, 3:1 UI)
- [ ] **Dynamic Type** - Respeta tamaño de fuente del sistema
- [ ] **Touch Targets** - Mínimo 44x44pt (48x48dp)
- [ ] **Reduced Motion** - Respeta `prefers-reduced-motion`
- [ ] **Voice Control** - Acciones accesibles por voz

### 10. Internationalization (i18n)

- [ ] **i18n Setup** - `expo-localization` + `i18next` o `lingui`
- [ ] **Locales** - ES (default), EN, PT, FR, DE
- [ ] **RTL Support** - Preparado para árabe/hebreo
- [ ] **Date/Number Formatting** - Locale-aware
- [ ] **Pluralization** - ICU message format

---

## 📅 Cronograma Sugerido (4 semanas paralelas)

| Semana | Frontend | Backend | Rest |
|--------|----------|---------|------|
| 1 | Design System + Player | Domain Hardening + Services | CI/CD + Assets + Docs structure |
| 2 | Home + Search | Ports + Repositories | Unit Tests + E2E Setup + Config |
| 3 | Library + Queue + Edit | Use Cases + DI + Config | Integration Tests + Security + a11y |
| 4 | Polish + Integration | Testing + Performance | Release Prep + Monitoring + i18n |

---

## ✅ Definition of Done (Proyecto Completo)

- [ ] **App Store / Play Store** - Aprobada y publicada
- [ ] **Crash-free rate** > 99.5%
- [ ] **Startup < 3s** (cold), < 1s (warm)
- [ ] **Playback start < 500ms** local
- [ ] **Test Coverage** > 80% domain/app
- [ ] **Bundle < 50MB** (JS + assets)
- [ ] **Documentation** completa y actualizada
- [ ] **Changelog** v1.0.0
- [ ] **Source maps** subidas a Sentry
- [ ] **Privacy Policy** publicada y linked