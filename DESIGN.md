---
version: 3.0.0
name: Elmer Jacobo Portfolio Design System
description: Dark-default editorial/technical visual system with restrained concentric radii, Geist Pixel typography, navy + cobalt palette, and Framer Motion reveals.
colors:
  primary: "#6B8AFF"
  accent: "{colors.primary}"
  accent-fill: "{colors.cobalt-500}"
  cobalt-300: "#C7D3FF"
  cobalt-400: "#98ADFF"
  cobalt-500: "{colors.primary}"
  cobalt-600: "#4F6CF0"
  cobalt-700: "#2F4BE0"
  cobalt-800: "#1C2A6B"
  ink-950: "#080B14"
  ink-900: "#0B0F1A"
  ink-850: "#0F1422"
  ink-800: "#151B2C"
  ink-700: "#252E47"
  ink-600: "#3A4566"
  chalk-50: "#EAF0FF"
  chalk-200: "#B4BFDB"
  chalk-400: "#7F8BAA"
  chalk-600: "#4D5875"
  canvas: "{colors.ink-950}"
  surface-inset: "{colors.ink-900}"
  surface: "{colors.ink-850}"
  surface-raised: "{colors.ink-800}"
  rule: "{colors.ink-700}"
  rule-strong: "{colors.ink-600}"
  outline: "{colors.ink-600}"
  text: "{colors.chalk-50}"
  text-secondary: "{colors.chalk-200}"
  text-muted: "{colors.chalk-400}"
  text-dim: "{colors.chalk-400}"
  on-accent: "{colors.ink-950}"
  scrim: "{colors.ink-950}"
  alert-500: "#FF4A1C"
  canvas-light: "#F4F7FF"
  surface-inset-light: "#ECF1FD"
  surface-light: "#E6ECFA"
  surface-raised-light: "#FFFFFF"
  rule-light: "#CBD5EC"
  rule-strong-light: "#8E9BC0"
  outline-light: "#6A7699"
  text-light: "#080B14"
  text-secondary-light: "#2A3350"
  text-muted-light: "#4D5875"
  accent-light: "#2F4BE0"
  accent-fill-light: "#2F4BE0"
  on-accent-light: "#F4F7FF"
rounded:
  md: 6px
  lg: 8px
  xl: 12px
  2xl: 16px
  full: 9999px
---

## Overview

The Elmer Jacobo portfolio is the personal home of the **Eskala** brand and uses its "Cobalto" palette in a **dark-default modern editorial/technical system**: a navy canvas (`#080B14`), tonal surface elevation (`#0B0F1A`, `#0F1422`, `#151B2C`), cool off-white typography (`#EAF0FF`), and a single cobalt signal (`#6B8AFF`). An explicit light theme (`html.light`) preserves the same semantic structure, typography, and geometry, with `#2F4BE0` as its accent. Downloadable PDF cheatsheets use the same palette and carry the Eskala mark.

## Color System

- **Palette:** `#080B14` canvas, `#0B0F1A` inset cards/panels, `#0F1422` nested surfaces & media wells, `#151B2C` active/raised highlights, `#252E47` hairline borders, `#3A4566` interactive outlines, `#EAF0FF` primary text, `#B4BFDB` secondary copy, `#7F8BAA` metadata, `#6B8AFF` single accent, and `#FF4A1C` form-error alert only.
- **Clean canvas:** No full-page background column lines (`GridOverlay` removed) or checkered grid textures (`plate-bed` removed). A single subtle top ambient radial wash (`hero-ambient`) softly grounds the Hero section.

## Concentric Radius Hierarchy

Corners follow a restrained, concentric precision scale — never `rounded-full` pills on buttons or cards:

- **`rounded-2xl` (16px):** Modals (`CaseStudyDialog`, `CommandPalette`, Cal booking), major cards & panels (`Experience`, `Process`, `Services`, `ResourceCard`, `PostCard`, `Faq` container, `Contact` channels panel), `MediaPlate` frames, and the `About` portrait.
- **`rounded-xl` (12px):** Nested containers inside cards (metric strips, form inputs, search bars, `ChannelRow`, hero step cells, code blocks, `TableOfContents`, `Callout`, cheatsheet tips, toasts).
- **`rounded-lg` (8px):** Buttons, CTAs (`ArrowLink` action/outline, submit, details, download), nav links, theme/locale/search controls, `Pill` availability badge, category filters, FAQ toggle buttons.
- **`rounded-md` (6px):** Compact metadata tags (tech stack chips, language badges, `<kbd>` keys, inline command tokens, code copy buttons).
- **`rounded-full` (9999px):** Reserved strictly for circular 6px–8px status dots.

## Photo Prints

- The `/about` story mounts its photos on paper (`print`, `print-accent`, `on-print` tokens; `rounded-lg` paper, `rounded-xs` photo) with the caption on the margin and a static tilt of 2–3 degrees.
- One photo is a loose print. Two photos after the same paragraph overlap as then and now, the newer one on `print-accent`.
- This treatment is only for personal memories; project and product media keep `MediaPlate`.

## Border Discipline

- Major sections separate with a single top `border-t border-rule` on `<section>`.
- `SectionHeader` sits cleanly in whitespace without a redundant horizontal rule beneath it.
- Internal pages open with `PageHeader`: a link one level up, optional metadata, the title, and the lead stacked below it, all on the content's left edge (column 2 on desktop) and without a section number.
- Cards and containers own their single `border border-rule`; lists inside containers (FAQ, Related Posts, metrics bands) use `divide-y` / `divide-x` without stacked outer rules.

## Typography Scale

Two companion Geist typefaces loaded on `<html>` (`src/app/[locale]/layout.tsx` and `src/app/global-not-found.tsx`): `Geist Pixel` (`GeistPixel`, `--font-geist-pixel`) for the site's editorial/UI voice, and `Geist Mono` (`GeistMono`, `--font-geist-mono`) for code, commands, keyboard shortcuts, and technical data axes:
- **Display (`--font-display`):** `Geist Pixel` (`u-wide` uppercase bold).
- **Body & UI labels (`--font-sans`):** `Geist Pixel` (standard copy, `u-label`, `u-meta`, eyebrows, buttons).
- **Code & Technical Mono (`--font-mono`):** `Geist Mono` (blog code blocks & inline `<code>`, cheatsheet `<pre>` / `<code>` / `.key` command tokens, case-study inline command chips, `<kbd>` shortcuts, and GitHub chart / timeline data labels).

| Token | Fluid CSS size | Role |
| --- | --- | --- |
| `mega` | `clamp(3.25rem, 10.5vw, 10.5rem)` | Hero brand name (the `byline` below it uses `h1`) |
| `display` | `clamp(2.5rem, 6vw, 5.5rem)` | Closing Contact headline |
| `h1` | `clamp(2rem, 4vw, 3.5rem)` | Section headings (`SectionHeader`) & internal page `<h1>` (`PageHeader`) |
| `h2` | `clamp(1.375rem, 2.2vw, 2rem)` | Card titles across Services, Experience, Projects, Process, Resources, Blog & Footer marquee |
| `h3` | `clamp(1.125rem, 1.45vw, 1.375rem)` | Row titles, tabs, FAQ questions, metric figures, prose `<h2>` |
| `lead` | `clamp(1.0625rem, 1.5vw, 1.4375rem)` | Section leads & taglines |
| `body` | `clamp(0.9375rem, 1vw, 1.0625rem)` | Standard paragraphs & inputs |
| `meta` | `0.8125rem` (13px) | Buttons, mono metadata rails |
| `micro` | `0.6875rem` (11px) | Eyebrows, indices, stack chips |

## Icons & Motion

- **Icons:** Lucide React with rounded default strokes (`strokeWidth={1.75}`), harmonized with the rounded surfaces. The Eskala "Peldaños" mark (`src/shared/lib/brand-mark.ts`) remains separate.
- **Motion:** Framer Motion (`LazyMotion` + `domAnimation` + `MotionConfig reducedMotion="user"`), native scrolling, `cubic-bezier(0.22, 1, 0.36, 1)` curve, non-overlapping `<Reveal>` and `<MediaReveal>` entrances, and `useModalDialog` scroll locking.
