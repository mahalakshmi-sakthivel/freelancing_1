---
name: Mithila Designers
colors:
  surface: '#fcf9f3'
  surface-dim: '#dcdad4'
  surface-bright: '#fcf9f3'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3ed'
  surface-container: '#f0eee8'
  surface-container-high: '#ebe8e2'
  surface-container-highest: '#e5e2dc'
  on-surface: '#1c1c18'
  on-surface-variant: '#4e453e'
  inverse-surface: '#31312d'
  inverse-on-surface: '#f3f0ea'
  outline: '#80756c'
  outline-variant: '#d2c4ba'
  surface-tint: '#715a45'
  primary: '#42301d'
  on-primary: '#ffffff'
  primary-container: '#5b4632'
  on-primary-container: '#d2b59b'
  inverse-primary: '#dfc1a7'
  secondary: '#8f4e00'
  on-secondary: '#ffffff'
  secondary-container: '#fda554'
  on-secondary-container: '#703c00'
  tertiary: '#413207'
  on-tertiary: '#ffffff'
  tertiary-container: '#5a481c'
  on-tertiary-container: '#d1b781'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#fcddc2'
  primary-fixed-dim: '#dfc1a7'
  on-primary-fixed: '#281808'
  on-primary-fixed-variant: '#57432f'
  secondary-fixed: '#ffdcc2'
  secondary-fixed-dim: '#ffb77b'
  on-secondary-fixed: '#2e1500'
  on-secondary-fixed-variant: '#6d3a00'
  tertiary-fixed: '#fbe0a6'
  tertiary-fixed-dim: '#dec48c'
  on-tertiary-fixed: '#251a00'
  on-tertiary-fixed-variant: '#564419'
  background: '#fcf9f3'
  on-background: '#1c1c18'
  surface-variant: '#e5e2dc'
  soft-beige: '#EFE6D8'
  cream-surface: '#FFFEFB'
  deep-brown: '#33271F'
  warm-grey: '#81766B'
  light-sand: '#E5D9C8'
typography:
  display-lg:
    fontFamily: EB Garamond
    fontSize: 56px
    fontWeight: '500'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: EB Garamond
    fontSize: 36px
    fontWeight: '500'
    lineHeight: 42px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: EB Garamond
    fontSize: 40px
    fontWeight: '500'
    lineHeight: 48px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: EB Garamond
    fontSize: 28px
    fontWeight: '500'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: EB Garamond
    fontSize: 28px
    fontWeight: '500'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: EB Garamond
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  caption:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system supports a dual-experience architecture for a refined South Indian tailoring and fashion boutique: an editorial, warm public storefront and a dependable, business-first private owner dashboard.

- **Brand Personality:** Warm, traditional-yet-contemporary, and quietly luxurious. It evokes the tactility of handloom silk, fine zari work, and bespoke tailoring without feeling ostentatious.
- **Target Audience:** Discerning clientele seeking custom bridal and traditional South Indian garments (such as maggam-work blouses and pattu pavadai) alongside a single-owner operator managing orders, measurements, and finances.
- **Design Style:** **Editorial Minimalism** paired with **Corporate / Modern** utility. The public experience leans on generous whitespace, warm ivory canvases, and expressive serif typography, while the private dashboard shifts to compact, high-clarity data presentation with restrained accents.

## Colors

The palette is anchored in a single, warm-neutral light mode inspired by raw silk, sandalwood, and antique gold.

- **Primary (`#5B4632` Mocha Brown):** Used for primary navigation, editorial headings, key CTAs, and active dashboard states.
- **Secondary (`#C8792C` Burnt Amber):** Reserved for status highlights, offer labels, selected states, and promotional banners.
- **Tertiary (`#F4D9A0` Champagne Gold):** Applied sparingly for fine decorative accents, icons, dividers, and subtle highlights.
- **Surfaces & Neutrals:** `#FAF7F1` (Warm Ivory) serves as the main page canvas, `#EFE6D8` (Soft Beige) provides secondary section contrast, and `#FFFEFB` (White/Cream) elevates cards and interactive containers.
- **Text & Borders:** `#33271F` (Deep Brown) handles primary body copy for high-contrast legibility, `#81766B` (Warm Grey) supports muted metadata, and `#E5D9C8` (Light Sand) defines crisp, 1px structural dividers.

## Typography

The typographic hierarchy balances expressive editorial grace with utilitarian precision:

- **Editorial Serif (`EB Garamond`):** Used exclusively for public-facing display titles and section headings to evoke bespoke craftsmanship.
- **UI & Data Sans (`Inter`):** Used for all body copy, navigation, form labels, tables, and financial figures. Decorative serif fonts are strictly avoided in the owner dashboard to preserve rapid scannability.
- **Responsive Scaling:** Display and large headline roles step down on mobile viewports (`display-lg-mobile`, `headline-lg-mobile`) to maintain balanced line lengths without crowding narrow screens.

## Layout & Spacing

This design system uses a **12-column fluid grid** that adapts its density between the public boutique and the private owner dashboard.

- **Public Boutique:** Prioritizes generous whitespace (`space-xl` between sections) to let garment photography and hand-sketched illustrations breathe. Collection grids display 3–4 columns on desktop (`1280px`–`1440px`), 2 columns on tablet (`768px`), and 1–2 columns on mobile (`390px`).
- **Owner Dashboard:** Shifts to a compact, comfortable rhythm (`space-sm` and `space-md`) for tables, order drawers, and measurement forms, maximizing data visibility without feeling cramped.
- **Breakpoints:** Mobile (`390px`), Tablet (`768px`), Laptop (`1280px`), and Desktop (`1440px`), with outer margins scaling from `1.5rem` on mobile to generous centered containers on wide viewports.

## Elevation & Depth

Depth is conveyed through **tonal layers** and **low-contrast outlines** rather than heavy drop shadows:

- **Surface Hierarchy:** Cards and interactive panels sit in `#FFFEFB` (White/Cream) atop `#FAF7F1` (Warm Ivory) or `#EFE6D8` (Soft Beige) canvases, framed by crisp `1px` borders in `#E5D9C8` (Light Sand).
- **Interactive Lift:** Public collection cards use a subtle, ambient hover lift paired with a gentle border-color shift toward `#C8792C` (Burnt Amber) or `#5B4632` (Mocha Brown).
- **Sticky Navigation:** The top navigation bar uses a translucent `#FAF7F1` backdrop with a bottom `1px` Light Sand divider to anchor scrolling.

## Shapes

The shape language is **Soft** (`roundedness: 1`), pairing clean, tailored edges with subtle warmth:

- **Standard Controls & Cards:** `0.25rem` (`4px`) to `0.5rem` (`8px`) corner radius keeps buttons, inputs, and garment cards structured and refined.
- **Modals & Drawers:** `0.75rem` (`12px`) radius softens larger overlay containers in the owner dashboard.
- **Dividers:** Hairline `1px` solid rules in `#E5D9C8` separate content blocks cleanly.

## Components

All components share the warm-neutral palette and `Inter` UI typography, adapting density between public and dashboard contexts:

- **Buttons:** Primary actions use solid `#5B4632` (Mocha Brown) fills with `#FFFEFB` text and `0.25rem` radius. Secondary actions use `#FFFEFB` surfaces with `1px` `#E5D9C8` borders and `#33271F` text.
- **Chips & Status Badges:** Compact `0.25rem` pills. Promotional or active status chips use `#F4D9A0` (Champagne Gold) or `#C8792C` (Burnt Amber) backgrounds with `#33271F` text for immediate legibility.
- **Cards:** `#FFFEFB` surface with `1px` `#E5D9C8` border. Public garment cards feature `3:4` or `4:5` aspect-ratio imagery with generous internal padding; dashboard summary cards use compact `1rem` padding.
- **Input Fields & Forms:** `#FFFEFB` background, `1px` `#E5D9C8` border, `#33271F` input text, and `#81766B` placeholder text. Focus states highlight with `#5B4632` borders.
- **Lists & Tables (Dashboard):** Clean horizontal `1px` `#E5D9C8` row dividers, `#EFE6D8` subtle hover states, and tabular numerals in `Inter` for pricing and measurements.
- **Checkboxes & Radio Buttons:** `1px` `#81766B` outlines that fill with `#5B4632` when selected.
- **Signature Visuals & Iconography:** Crisp `Lucide` icons paired with bespoke hand-sketched South Indian blouse illustrations (`hero-blouse-fashion-sketch`) on the public storefront.