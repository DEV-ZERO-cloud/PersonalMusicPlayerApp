---
name: Obsidian Kinetic
colors:
  surface: '#11131b'
  surface-dim: '#11131b'
  surface-bright: '#373942'
  surface-container-lowest: '#0c0e16'
  surface-container-low: '#191b24'
  surface-container: '#1d1f28'
  surface-container-high: '#282933'
  surface-container-highest: '#33343e'
  on-surface: '#e2e1ee'
  on-surface-variant: '#c3c5d8'
  inverse-surface: '#e2e1ee'
  inverse-on-surface: '#2e3039'
  outline: '#8d90a1'
  outline-variant: '#434655'
  surface-tint: '#b5c4ff'
  primary: '#b5c4ff'
  on-primary: '#00297a'
  primary-container: '#346cfa'
  on-primary-container: '#000419'
  inverse-primary: '#0051df'
  secondary: '#b5c4ff'
  on-secondary: '#182c67'
  secondary-container: '#31437f'
  on-secondary-container: '#a0b2f6'
  tertiary: '#ffb59b'
  on-tertiary: '#5b1a00'
  tertiary-container: '#cd4d17'
  on-tertiary-container: '#100200'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b5c4ff'
  on-primary-fixed: '#00174d'
  on-primary-fixed-variant: '#003cab'
  secondary-fixed: '#dce1ff'
  secondary-fixed-dim: '#b5c4ff'
  on-secondary-fixed: '#00164e'
  on-secondary-fixed-variant: '#31437f'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59b'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#812800'
  background: '#11131b'
  on-background: '#e2e1ee'
  surface-variant: '#33343e'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.03em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 34px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 30px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.015em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 22px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: -0.005em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0em
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-xs:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.05em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.5rem
  margin: 1rem
  margin-lg: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

The design system establishes a high-performance, distraction-free environment for audio playback and discovery. Rooted in pure utility, tactile precision, and dark minimalism, it balances raw functional speed with immersive musical focus.

### Personality & Audience
- **Target Audience:** Modern listeners, audiophiles, and creators who prioritize intuitive discovery, zero latency, and tactile screen interactions over decorative clutter.
- **Emotional Response:** Sharp, focused, tactile, and cinematic. The UI recedes into deep matte black surfaces, thrusting album artwork and playback states into absolute high-contrast clarity.

### Design Movement: Tactical Matte Minimalism
- **Zero Gradient Noise:** Strict avoidance of noisy blurs, glowing drop-shadows, and multi-stop gradients. Structural clarity is achieved via precise solid fills, flat surfaces, and tight hairline borders.
- **Tactile Ergonomics:** Controls are weighted for single-handed thumb reaches. Primary actions leverage full pill capsules, ultra-crisp line weights, and snap micro-interactions that feel engineered rather than painted.

## Colors

The palette is engineered specifically for deep-contrast low-light readability and OLED energy efficiency. It relies on calibrated solid steps of matte pitch black, pure white typography, and a vibrant kinetic blue accent.

### Color Tokens & Roles
- **Base Canvas (`#0D0D11`):** The absolute foundational background. Used for the root canvas, system safe areas, and persistent bottom-bar structures.
- **Surface Elevation 1 (`#16161D`):** Primary card container fill, horizontal carousels, and inactive tactile modules.
- **Surface Elevation 2 (`#22222B`):** Elevated overlays, sheets, input tracks, contextual action sheets, and scrubbing track bases.
- **Accent Kinetic Blue (`#346CFA`):** Single-point activation color. Reserved strictly for active playback states, primary action buttons, verified indicators, and high-priority toggle states.
- **Primary Content (`#FFFFFF`):** Song titles, primary section headers, active icons, and dynamic status tokens.
- **Secondary Content (`#8E8E93`):** Artist credits, secondary metadata, scrub timestamps, and auxiliary control states.
- **Subtle Surface Outline (`#2A2A35`):** Structural boundary token used for razor-sharp flat borders and divider lines across dark surfaces.
- **Disabled / Tertiary Content (`#48484A`):** Inactive scrubbing bars, disabled switch rails, and low-priority iconography.

## Typography

The type scale utilizes Inter for its precise geometry, exceptional legibility at micro scales, and neutral character that allows music metadata to dominate.

### Hierarchy & Rules
- **Display Weights:** Heavy weights (`700` and `800`) are applied to titles with negative letter tracking to build an authoritative editorial presence on mobile viewports.
- **Metadata Treatment:** Artist attribution, secondary tags, and track timestamps must always pair `body-md` or `body-sm` with color `#8E8E93` to prevent visual collision with song titles.
- **Numerical Tabular Alignment:** Use tabular figures (`font-variant-numeric: tabular-nums`) across playback time displays, track positions, and duration counters to prevent jitter during scrub and stream updates.
- **Caps & Badges:** Use `label-xs` set to uppercase for format tags (`LOSSLESS`, `EXPLICIT`, `LIVE`) with `+0.05em` letter-spacing.

## Layout & Spacing

Layout geometry follows an 8-point continuous vertical rhythm, built around hand-held thumb zones and frictionless scrolling surfaces.

### Mobile Grid & Spatial Strategy
- **Base Grid:** Fixed outer margin of `16px` (`margin`) on mobile screens, expanding to `24px` (`margin-lg`) on tablets. 
- **Horizontal Carousels:** Media rails bleed edge-to-edge with leading indentation locked to the canvas margin (`16px`). Inter-item guttering stays fixed at `12px` or `16px`.
- **Thumb Anchoring:** Primary playback mechanisms (Now Playing bar, Play/Pause master triggers, and scrubber rails) are anchored within the lower 35% of the mobile viewport.
- **Docked Player Clearance:** All standard scrolling views mandate a bottom safe padding of `84px` plus the native device inset to accommodate the persistent mini-player.

## Elevation & Depth

This system rejects ambient skeuomorphic drop-shadows and frosted glass noise. Depth is communicated strictly via tonal surface stepping and microscopic edge delineation.

### Tonal Hierarchy
- **Level 0 (Base Canvas - `#0D0D11`):** The bottommost layer for lists, main library screens, and background canvases.
- **Level 1 (Docked Surfaces - `#16161D`):** Static cards, drawer backdrops, and the persistent mini-player.
- **Level 2 (Active Elements & Modals - `#22222B`):** Full-screen Now Playing backplates, modal bottom sheets, contextual popovers, and floating pill chips.

### Edge Definition & Low-Contrast Outlines
- When a floating surface or sheet sits atop an identical or adjacent tone, separation is achieved via a hairline border: `1px solid #2A2A35`.
- Floating action buttons and mini-players utilize a dual-layer separation technique: an inner surface of `#16161D` with a perimeter stroke of `1px solid #22222B`, completely devoid of diffuse shadows.

## Shapes

The interface blends high-radius tactile pill geometry with tight, structural card corners, reflecting high-end personal audio hardware.

### Radius System
- **Pills (Interactive Controls):** Buttons, category chips, scrubber thumbs, and search bars use continuous pill geometry (`rounded-full` / `9999px`) to invite touch.
- **Artwork & Album Containers:** Strictly `8px` corner radius. This keeps the cover art true to original physical LP/CD packaging while eliminating harsh phone-edge friction.
- **Surface Sheets & Modals:** Sheet tops adopt `24px` top radii to soften vertical transitions, framed with a centered drag handle (`36px × 4px`, color `#48484A`, `rounded-full`).

## Components

### Buttons & Tactile Pills
- **Primary Play Button:** Solid pill capsule filled with Kinetic Blue (`#346CFA`), text and icons rendered in solid black (`#0D0D11`) using `label-lg`. Zero border. On press: direct scale transform down to `0.96`.
- **Secondary / Action Pill:** Matte surface (`#16161D`) with hairline border (`1px solid #2A2A35`) and white text (`#FFFFFF`).
- **Icon Buttons:** Pure `44x44px` target area, transparent background, `#FFFFFF` icon with a tactile tap state transitioning to `#16161D`.

### Filter Chips
- Height of `32px`. Unselected state: fill `#16161D`, text `#8E8E93`, border `1px solid transparent`.
- Selected state: fill `#FFFFFF`, text `#0D0D11`, weight `label-md`. Instant toggle response with zero gradient.

### Track Lists & Rows
- Height of `56px` to `64px` for single-line and two-line track items.
- Leading: `44x44px` album square with `8px` corner radius, or monospaced track sequence number (`14px`, `#8E8E93`).
- Center: Track title (`body-lg`, `#FFFFFF`) stacked above artist name (`body-sm`, `#8E8E93`). If playing, track title turns `#346CFA`.
- Trailing: Action triggers (heart/favorite icon, three-dot overflow) centered vertically with `40x40px` tap targets.

### Input Fields & Search
- Solid container (`#16161D`), border `1px solid #2A2A35`, height `48px`, `rounded-full`.
- Leading magnifying glass in `#8E8E93`. Placeholder text in `#8E8E93`. Active typing state shifts border to `#48484A`. Clear button appears as a solid `#22222B` disc with white cross glyph.

### Audio Scrubber Bar & Controls
- Scrubber rail: `4px` tall, background `#22222B`, `rounded-full`.
- Progress fill: `#FFFFFF` or `#346CFA` during playback.
- Scrubber thumb: `12px` solid white circle, scaling to `16px` on drag.
- Timestamps: Placed directly below the rail ends in `label-xs` tabular layout, colored `#8E8E93`.

### Mini-Player Dock
- Floats `8px` above the bottom navigation bar. Height `56px`, fill `#16161D`, border `1px solid #2A2A35`, `rounded-lg` (`16px`).
- Features inline thumbnail (`40x40px`), truncated single-line title/artist marquee, dynamic play/pause toggle (`#FFFFFF`), and an integrated hairline scrubber at the bottom edge (`2px` height, `#346CFA`).