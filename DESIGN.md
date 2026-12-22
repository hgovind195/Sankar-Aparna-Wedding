---
name: "Sankar & Aparna — Kerala Parchment Wedding"
project_id: "4268369545912209362"
source_url: "https://stitch.google.com/projects/4268369545912209362"
description: "A warm, heirloom parchment-and-ink design system for a traditional South Indian wedding invitation and multi-page celebration website."
---

# DESIGN.md — Sankar & Aparna Kerala Parchment Wedding

Extracted directly from Stitch project **Wedding Invitation Web Page** (`projects/4268369545912209362`).

## Overview

This design system captures the warmth and reverence of a traditional Kerala wedding invitation printed on aged parchment paper. It pairs deep espresso-ink typography and carved teakwood-sienna accents with banana-leaf olive highlights over textured watercolor sky-and-sand and antique parchment canvases. The tone is ceremonial, heartfelt, and effortless for guests to scan—surfacing the couple's names, family lineage, auspicious timings, live countdown, scannable Google Maps venue QR codes, full wedding day schedule, and RSVP confirmation without visual clutter.

## Colors

The palette draws directly from the watercolor temple backdrop: warm ivory-sand surfaces (`#FFF8F3` to `#F0E0CA`), deep espresso ink (`#221A0D`), carved teakwood brown (`#532908`) for primary ceremonial actions, fresh banana-leaf green (`#4D6536`) for secondary reception/venue actions, and deep cerulean sky (`#003851`) for subtle sky-washed accents.

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `primary` | `#532908` | Calligraphic couple names, primary ceremonial buttons, highlighted Muhurtham border/badge |
| `on-primary` | `#FFFFFF` | Text and icons on `primary` surfaces |
| `primary-container` | `#6E3F1D` | Hover state for primary buttons and deeper ceremonial accents |
| `on-primary-container` | `#FFDCC7` | Text/icons on `primary-container` |
| `secondary` | `#4D6536` | Banana-leaf green for reception venue actions, session eyebrows, countdown kicker |
| `on-secondary` | `#FFFFFF` | Text and icons on `secondary` surfaces |
| `secondary-container` | `#CFECB0` | Soft green icon badge background (e.g., RSVP confirmation checkmark) |
| `on-secondary-container` | `#21360C` | High-contrast text/icons on `secondary-container` |
| `tertiary` | `#003851` | Deep cerulean sky accent |
| `on-tertiary` | `#FFFFFF` | Text/icons on `tertiary` |
| `tertiary-container` | `#015072` | Elevated cerulean surface |
| `on-tertiary-container` | `#C7E7FF` | Text/icons on `tertiary-container` |
| `error` | `#BA1A1A` | Required field asterisks and validation errors |
| `on-error` | `#FFFFFF` | Text/icons on `error` |
| `background` | `#FFF8F3` | Base warm ivory page canvas |
| `on-background` | `#221A0D` | Deep espresso-ink body text |
| `surface` | `#FFF8F3` | Primary sheet background (often rendered translucent as `rgba(255, 248, 243, 0.80–0.90)`) |
| `surface-dim` | `#E8D8C2` | Recessed/dimmed parchment tone |
| `surface-container-lowest` | `#FFFFFF` | Form inputs, QR code background boxes |
| `surface-container-low` | `#FFF2E1` | Venue cards, countdown tiles, timeline items, secondary buttons |
| `surface-container` | `#FCECD5` | Hover tint for secondary surfaces, highlighted Muhurtham card fill |
| `surface-container-high` | `#F6E6D0` | Soft ambient flame glow backdrop |
| `surface-container-highest` | `#F0E0CA` | Timeline node centers, deepest parchment layer |
| `on-surface` | `#221A0D` | Primary headings and body ink |
| `on-surface-variant` | `#52443C` | Secondary descriptions, subtitles, addresses, captions |
| `outline` | `#84746B` | Form control borders and focus anchors |
| `outline-variant` | `#D6C3B8` | Crisp `1px` card hairlines, horizontal dividers, timeline rail |
| `shadow` | `#221A0D` | Warm ambient card shadows |
| `qr-ink` | `#251A04` | High-contrast espresso ink used for generated SVG QR code modules |

```yaml
colors:
  primary: "#532908"
  on-primary: "#FFFFFF"
  primary-container: "#6E3F1D"
  on-primary-container: "#FFDCC7"
  secondary: "#4D6536"
  on-secondary: "#FFFFFF"
  secondary-container: "#CFECB0"
  on-secondary-container: "#21360C"
  tertiary: "#003851"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#015072"
  on-tertiary-container: "#C7E7FF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  background: "#FFF8F3"
  on-background: "#221A0D"
  surface: "#FFF8F3"
  surface-dim: "#E8D8C2"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#FFF2E1"
  surface-container: "#FCECD5"
  surface-container-high: "#F6E6D0"
  surface-container-highest: "#F0E0CA"
  on-surface: "#221A0D"
  on-surface-variant: "#52443C"
  outline: "#84746B"
  outline-variant: "#D6C3B8"
  shadow: "#221A0D"
```

## Typography

Three Google Fonts establish the classic invitation hierarchy:
- **Great Vibes** (`script`) — Calligraphic script for the bride & groom's names.
- **Cormorant Garamond** (`display`, `headline`, `title`, `body-lg`) — Ceremonial serif for dates, countdown numerals, section headings, family lineage, and invitation copy.
- **Merriweather Sans** (`body`, `label`, `title-sm`) — Crisp, legible sans-serif for venue descriptions, addresses, form controls, timestamps, and interactive buttons.

| Token | Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `script-lg` | Great Vibes | `64px` | `400` | `76px` | `0px` |
| `script-lg-mobile` | Great Vibes | `44px` | `400` | `54px` | `0px` |
| `display-lg` | Cormorant Garamond | `40px` | `600` | `48px` | `0.5px` |
| `display-lg-mobile` | Cormorant Garamond | `28px` | `600` | `36px` | `0.25px` |
| `headline-lg` | Cormorant Garamond | `32px` | `600` | `40px` | `0.5px` |
| `headline-md` | Cormorant Garamond | `24px` | `600` | `32px` | `0.5px` |
| `title-lg` | Cormorant Garamond | `20px` | `600` | `28px` | `0.75px` |
| `title-sm` | Merriweather Sans | `14px` | `600` | `20px` | `0.5px` |
| `body-lg` | Cormorant Garamond | `18px` | `500` | `26px` | `0.25px` |
| `body-md` | Merriweather Sans | `15px` | `400` | `24px` | `0px` |
| `body-sm` | Merriweather Sans | `13px` | `400` | `20px` | `0px` |
| `label-lg` | Merriweather Sans | `14px` | `600` | `20px` | `0.5px` |
| `label-sm` | Merriweather Sans | `12px` | `600` | `16px` | `0.75px` |

Google Fonts stylesheet:
```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Great+Vibes&family=Merriweather+Sans:wght@400;600;700&display=swap" rel="stylesheet">
```

## Layout & Spacing

- **Container model:** Centered editorial column (`max-w-4xl`, `896px` on the invitation and schedule pages; `max-w-3xl`, `768px` on RSVP; `max-w-2xl`, `672px` on the landing page) over full-bleed textured backdrops.
- **Responsive breakpoints:**
  - Mobile (`< 640px`, designed around `390px`): Single-column stacked cards, `2×2` countdown timer grid, compact typography (`script-lg-mobile`, `display-lg-mobile`), side temple decorations hidden for readability.
  - Tablet (`640px–767px`): `4`-column countdown row, expanded illustration widths.
  - Desktop (`≥ 768px`): Two-column equal-height venue card grid, full `script-lg` and `display-lg` scale, side decorative Kerala temple pillar / bells / Nilavilakku elements visible on the Event Schedule page.
- **Base spacing scale (`8px` grid):**

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on translucent parchment-tinted surface sheets (`rgba(255, 248, 243, 0.80–0.90)` and `rgba(255, 242, 225, 0.90–0.95)`) paired with crisp `1px` `outline-variant` (`#D6C3B8`) hairlines and warm espresso ambient shadows (`rgba(34, 26, 13, 0.08)`), letting the underlying watercolor sky/sand and parchment grain remain visible while preserving strong ink contrast. Subtle `backdrop-filter: blur(4px)` keeps sticky navigation and sheets legible over patterned textures.

## Shapes

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

- **Invitation & Schedule sheets:** `rounded-xl` (`24px`)
- **Venue & Timeline cards:** `rounded-lg` (`16px`)
- **Countdown tiles & QR frames:** `rounded-md` (`12px`)
- **Form inputs & standard buttons:** `rounded-DEFAULT` (`8px`)
- **Hero CTA, date pills & Muhurtham badge:** `rounded-full` (`9999px`)

## Motion & Micro-interaction

Motion is calm, warm, and ceremonial—with full `prefers-reduced-motion: reduce` support:

- **State change:** `150ms ease-out` on button hovers, focus rings, card hover tints, and checkbox options.
- **Surface enter:** `300ms cubic-bezier(0.2, 0, 0, 1)` gentle fade/rise for invitation sheets and confirmation panels.
- **Ceremonial ambient loops:**
  - `gentle-sway` (`6s ease-in-out infinite`): subtle pendulum motion on hanging temple bells.
  - `gentle-float` (`7s ease-in-out infinite`): soft vertical levitation on the illustrated monogram, ceremonial couple-around-fire stage, and side temple decorations.
  - `flame-glow` (`2.8s ease-in-out infinite`): warm ambient pulsing glow behind the sacred wedding fire and Nilavilakku lamp.
- **Countdown numerals:** `font-variant-numeric: tabular-nums` so ticking seconds never shift layout.

## Voice & Content Strategy

- **Tone:** Warm, respectful, and celebratory—honoring traditional Kerala invitation wording ("Together With Their Families", "Your Presence And Blessings Are Cordially Requested").
- **Capitalisation:** Ceremonial uppercase with generous tracking for invitation headers, dates, session eyebrows, and family lines; sentence case for interactive buttons ("Open Marriage Venue Map", "Open Reception Venue Map", "Enter Invitation", "Confirm Attendance").
- **Dates & numbers:** Traditional Malayalam calendar date `(17 Makaram 1202)` paired with `Sunday | 31st | January 2027`. Live countdown targets `2027-01-31T10:30:00+05:30` (IST).

## Components

Canonical components from Stitch `components/`:

- **Button** (`button.html`):
  - `button-primary` — Solid teakwood `#532908` fill, white text, hover `#6E3F1D`, `8px` radius (`rounded-full` for hero Enter Invitation CTA).
  - `button-icon` — `40×40px` circular outline utility control (`surface-container-low` fill, `outline-variant` border) for copy-address actions.
  - `button-with-icon` — Leading/trailing icon button in `primary` (marriage map/schedule/RSVP), `secondary` banana-leaf green (reception map), or bordered parchment outline (back nav, calendar).
- **Card** (`card.html`):
  - `card-elevated` — Translucent parchment schedule/info tile (`surface-container-low` 95%, `outline-variant` border, `16px` radius).
  - `card-action` — Equal-height venue card combining ceremony header, timing/address, embedded scannable SVG QR code, and bottom-anchored map CTA + copy button.
  - `card-interactive` — Hover-responsive link card for quick section jumps.
- **Typography** (`typography.html`):
  - `typography-display`, `typography-body`, `typography-label`.

## Screen Architecture

1. **Landing Page (`index.html` ← `screens/landing/LandingPage.html`)** — Vertically centered layout over the soft watercolor sky-and-sand backdrop featuring the Malayalam monogram emblem with swans & lotuses, `Sankar & Aparna` script display heading, `Enter Invitation` pill CTA, and quick links to Schedule & Wishes.
2. **Wedding Invitation (`invitation.html` ← `screens/wedding-invitation/WeddingInvitation.html`)** — Watercolor sky-and-sand backdrop with watermarked golden `Nirapara` rice pot; illustrated couple monogram intro section (radial-masked multiply blend); hero invitation sheet with sacred Ganesha SVG, family lineage, wedding date banner, live 1-second countdown timer, View Events & RSVP CTAs; moving ceremonial couple-around-fire illustration stage; two-column Marriage Venue (Akhilanjali Convention Centre, Varanad) & Reception Venue (Hilltop Convention Center, Cherthala) cards with real self-contained SVG QR codes, copy-address buttons, and Google Maps links; closing blessings footer (`Akash & Lakshmi`) with Google Calendar link and `.ics` download.
3. **Event Schedule & Timeline (`schedule.html` ← `screens/event-schedule/EventSchedule.html`)** — Antique parchment texture (`ca550b01d5b66dacd10e3ae06af30b16-caab51.jpg`) with live animated Kerala temple decorations (`templ-ad9e13.png`); back navigation & date badge; Morning Ceremony vertical timeline (10:00 AM Welcome, 10:30 AM Ceremony Commences, highlighted 11:00 AM Auspicious Muhurtham, 12:00 PM Traditional Wedding Sadhya); Evening Reception card (5:00 PM – 9:30 PM at Hilltop Convention Center, Cherthala); closing regards footer.
4. **RSVP & Attendance Confirmation (`rsvp.html` ← `screens/rsvp/RsvpConfirmation.html`)** — Watercolor sky-and-sand backdrop; RSVP form (Full Name, Phone/Email, mutually-exclusive event checkboxes, Guest Count, Arrival/Dietary Note, Blessings & Wishes); client-side `localStorage` persistence; confirmation summary card with Update Response action and saved wishes preview.

## Asset Inventory

All assets were fetched from Stitch project `4268369545912209362` into `assets/` with natural aspect ratios preserved via `width`/`height` attributes and CSS `aspect-ratio`:

- `assets/images/couple_holding_hands.png` (`701×472`, `1.485:1`) — Watercolor illustration of bride & groom holding hands (Landing)
- `assets/images/malayalam_monogram.png` (`446×386`, `1.155:1`) — Golden Malayalam `ശ`/`അ` monogram with swans & pink lotuses (Landing)
- `assets/images/temple-pillar-left.png` (`1024×1536`, `2:3`, transparent PNG) — Kerala carved wooden pillar, banana leaves, golden elephant & flowers (Invitation & Wishes flush left-edge decor)
- `assets/images/nilavilakku-lotus.png` (`1024×1536`, `2:3`, transparent PNG) — Lit brass Nilavilakku with white lotus flowers & bud (Invitation bottom-right corner decor, ~24–25svh height)
- `assets/images/temple-pillar-decor.png` (`941×1672`, `9:16`, transparent PNG) — Kerala carved temple pillar, banana leaves & garlands (archived asset)
- `assets/images/nirapara.png` (`1039×1391`, `0.747:1`) — Golden brass rice pot with jasmine garland (archived asset)
- `assets/images/wedding_mandapam.png` (`1280×999`, `1.281:1`, transparent PNG) — Watercolor couple seated in floral Kerala wedding mandapam (Invitation framed centerpiece)
- `assets/images/wedding_couple_fire.png` (`1010×1186`, `0.852:1`) — Bride & groom walking around sacred wedding fire (archived asset)
- `assets/uploads/soft-watercolour-sky-and-sand-gradient-dc4e9b.png` (`941×1672`, `9:16`) — Watercolor sky & sand gradient background (Landing, Invitation, RSVP; rendered on a fixed `::before` layer to prevent vertical stretch on tall mobile scroll)
- `assets/uploads/whatsapp-image-2026-12-11-at-1-24-50-pm-27271c.jpg` (`1254×1254`, `1:1`) — Illustrated portrait & S&A monogram emblem (Invitation intro)
- `assets/uploads/ca550b01d5b66dacd10e3ae06af30b16-caab51.jpg` (`576×1024`, `9:16`) — Antique aged parchment background texture (Schedule; fixed `::before` layer)
- `assets/uploads/templ-ad9e13.png` (`736×1308`, `9:16`) — Kerala carved temple pillar, bells, banana leaves & brass Nilavilakku (Schedule decor; subtle top-left corner on mobile, full side framing on desktop)
