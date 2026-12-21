---
name: "SMIU Smart Campus Navigation"
description: "Academic, high-clarity light-mode design system for the SMIU AI-powered campus route finder and search algorithm visualizer."
---

## Overview

SMIU Smart Campus Navigation is an academic, precision-first web dashboard built for university AI demonstrations. The visual personality is **clean, structured, and analytical**: crisp white surfaces over a cool light-grey canvas, deep navy typography (`#14213D`) for effortless reading, authoritative royal blue (`#1D4ED8`) for primary route actions, and deep teal (`#0F766E`) to signify algorithmic exploration and active traversal.

The interface avoids decorative clutter, heavy shadows, and marketing flourishes. Every card, map node, and metric readout prioritizes scannability, tabular precision, and transparent algorithm state.

## Colors

The palette anchors on the user-specified brand and functional colors, paired with cool slate-grey neutrals for clean academic hierarchy in light mode.

- **Primary (`#1D4ED8`):** Authoritative royal blue reserved for primary actions ("Find Route") and active route highlights.
- **Secondary / Exploration (`#0F766E`):** Deep teal used exclusively for BFS/DFS/A* exploration indicators, visited nodes, and active search steps.
- **Navy Ink (`#14213D`):** High-contrast navy for all headings, primary labels, and schematic map node titles.
- **Surfaces:** Pure white (`#FFFFFF`) elevated cards resting on a cool light-grey canvas (`#F8FAFC`) with subtle hairline borders (`#E2E8F0`).
- **Semantic Status:** Green/Teal (`#0F766E`) for connected/route-found states, Amber (`#B45309`) for loading or caution states, and Crimson (`#BA1A1A`) for no-route or backend error states.

```yaml
colors:
  primary: "#1D4ED8"
  on-primary: "#FFFFFF"
  primary-hover: "#1E40AF"
  primary-container: "#EFF6FF"
  on-primary-container: "#1E3A8A"
  secondary: "#0F766E"
  on-secondary: "#FFFFFF"
  secondary-container: "#CCFBF1"
  on-secondary-container: "#115E59"
  surface: "#F8FAFC"
  on-surface: "#14213D"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F1F5F9"
  surface-container: "#E2E8F0"
  surface-container-high: "#CBD5E1"
  on-surface-variant: "#475569"
  outline: "#64748B"
  outline-variant: "#E2E8F0"
  success: "#0F766E"
  on-success: "#FFFFFF"
  success-container: "#CCFBF1"
  on-success-container: "#115E59"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#92400E"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#991B1B"
  accent-amber: "#D97706"
```

## Typography

**Inter** serves as the sole UI typeface across headlines, controls, and body copy for clean geometric legibility in dense academic dashboards. **Source Code Pro** is paired for projected UTM coordinates, distance telemetry, and live execution metrics, always rendered with `tabular-nums`.

```yaml
typography:
  headline-lg:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.3px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The dashboard uses a **12-column responsive grid** on desktop (`1440px` target, `max-w-[1440px]`) with a 360px left control sidebar and a fluid main canvas housing the schematic campus map, route results, search visualization bar, and 3-column algorithm comparison row. On mobile (`390px`), all panels stack vertically into a single-column flow with 16px horizontal page padding and full-width controls.

An **8px base grid** (with 4px half-steps) governs all padding and gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 24px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast + subtle hairline borders** (`1px solid #E2E8F0`) paired with ultra-soft ambient shadows (`0 1px 3px rgba(20, 33, 61, 0.06)`). Cards sit cleanly on `#FFFFFF` above the `#F8FAFC` page canvas. Never use heavy drop shadows or glassmorphic blurs.

## Shapes

Rounded corners soften the technical data without feeling playful. Cards use `12px` (`lg`) radius, buttons and inputs use `8px` (`DEFAULT`), and status badges or pills use `9999px` (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and purposeful—no decorative loops or layout-shifting animations. Interactive controls respond in `120ms`, and step-by-step search exploration highlights transition smoothly in `200ms`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  step-highlight:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Academic, precise, transparent.
- **Capitalisation:** Title Case for campus locations, algorithm names (BFS, DFS, A*), and section headers; Sentence case for status messages and helper text.
- **Terminology:** Always refer to the four campus nodes by their exact names (`SMIU Main Building`, `Fountain Garden`, `Talpur House`, `IT Tower`). Never fabricate execution times or algorithm results—use explicit live placeholders (`-- ms` / `Pending run`) when results are not yet computed, and exact values (`246.15 m`, `3` hops, `3` nodes expanded) where specified.
- **Units:** Distances in meters (`m`) to two decimal places (`12.93 m`, `105.93 m`, `127.29 m`, `246.15 m`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Select** → `@components/select.html` — `select-native`, `select-custom`
