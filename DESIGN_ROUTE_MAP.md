# Mithila Designers — Design Route Map

This document maps every Stitch screen and asset in `stitch_ui_ux_frontend_design/` to its Next.js App Router route and reusable components.

## 1. Supplied Stitch Reference Inventory

### 1.1 Design Tokens & Specification
- `stitch_ui_ux_frontend_design/mithila_designers/DESIGN.md` — authoritative color, typography (`EB Garamond` + `Inter`), border radius, spacing, and surface tokens.
- `stitch_ui_ux_frontend_design/mithila_designers_complete_ui_ux_design_specification.md` — complete IA, clothing checklist, placeholder policy, and security/data rules.

### 1.2 Standalone Image Assets (`stitch_ui_ux_frontend_design/*/screen.png`)
| Stitch Folder | Role | Target Local Asset |
|---|---|---|
| `mithila_designers_logo/` | Brand logo | `/public/images/brand/logo.png` |
| `refined_hand_sketched_south_indian_designer_blouse_fashion_illustration_on_warm/` | Homepage hero signature sketch | `/public/images/hero/blouse-sketch.png` |
| `editorial_fashion_photograph_of_a_south_indian_woman_wearing_a_traditional/` | Women's Collection cover & Traditional Silk Blouse | `/public/images/garments/womens-traditional-silk-blouse.png` |
| `close_up_editorial_fashion_photograph_of_an_ornate_south_indian_bridal_maggam/` | Bridal Studio cover & Bridal Blouse | `/public/images/garments/womens-bridal-blouse.png` |
| `editorial_fashion_photograph_of_a_young_south_indian_girl_wearing_a_traditional/` | Girls' Collection cover & Pattu Pavadai | `/public/images/garments/girls-pattu-pavadai.png` |
| `editorial_fashion_photograph_of_a_little_south_indian_girl_wearing_a_festive/` | Kids' Collection (Girls Only) cover & Kids' Anarkali | `/public/images/garments/kids-anarkali.png` |
| `clean_editorial_photograph_of_neatly_pre_pleated_and_folded_south_indian_silk/` | Saree Pre-Pleating & Studio Worktable | `/public/images/services/saree-pre-pleating.png` |

> **Note on Individual Garment Assets:** Every garment type in Section 2.3 of the Master Build Requirements (13 women's designer blouses, 6 churidar/salwar, 6 kurtis, 3 women's traditional/occasion wear, 4 girls' collection, 4 kids' girls-only collection, 6 bridal detail slots, 2 saree service slots, 4 workspace/texture slots) has its own dedicated file path under `/public/images/...`. No boys or boys' clothing imagery is permitted anywhere.

### 1.3 Supplied Stitch HTML & Screen References
| Stitch Screen Folder | Routes Mapped | Notes |
|---|---|---|
| `mithila_designers_home_desktop/` | `/` | Desktop editorial layout: Hero sketch, 50% offer banner, 4 collections, 6 featured blouse highlights, services, gallery preview, why choose us, contact CTA, footer. |
| `mithila_designers_home_mobile/` | `/` (responsive mobile + drawer) | Mobile stacked hero, accessible slide-over nav drawer, 1-column collection cards, mobile contact block. |
| `women_s_collection/` | `/collections/women` | Category filter chips (`All`, `Designer Blouses`, `Churidar & Salwar`, `Kurtis`, `Pavadai Dhavani / Half Saree`, `Long Frocks`, `Lehenga Choli`), 3–4 col responsive grids, garment cards with Enquire modal/link. Expanded from 12 to all 13 blouses + 6 churidar/salwar + 6 kurtis + 3 traditional wear. |
| `girls_kids_collection_girls_only/` | `/collections/girls`, `/collections/kids` | Girls-only editorial hero, 4 Girls' cards (Pattu Pavadai, Girls' Half Saree, Designer Girls' Frock, Girls' Lehenga), 4 Kids' girls-only cards (Kids' Pavadai, Baby Frock, Kids' Anarkali, Girls' Ethnic Wear), Mother & Daughter fitting CTA. |
| `bridal_studio/` | `/bridal` | Bridal hero, exact 50% offer banner, 6-card Anatomy of a Bespoke Bridal Blouse (Front View, Back-Neck Design, Maggam-Work Detail, Aari/Embroidery Detail, Zari Detail, Coordinated Bridal Styling), Saree Pre-Pleating highlight. |
| `contact_enquiry/` | `/contact` | Two-column layout: Boutique Contact Info placeholders + validated Enquiry Form (Full Name, Phone, Garment/Service, Preferred Contact Method, Message) with status banner. |
| `admin_login_admin_login/` | `/admin/login` | Minimal centered card, logo, email/username, password with visibility toggle, session-expired / invalid-credentials alert banner, no sign-up link. |
| `owner_dashboard_overview/` | `/admin/dashboard` | Fixed left sidebar (10 links), sticky top bar with global search & logout, Quick Actions bar, 6 KPI summary cards, Recent Orders table, Upcoming Deliveries list. |
| `universal_search_customers_list/` | `/admin/search`, `/admin/customers` | Universal search input with clear button, filter chips (`All`, `Customers`, `Orders`, `Outstanding Balance`, `Active Orders`), highlighted match snippets, paginated table, Add Customer modal/drawer. |
| `customer_profile_tabbed/` | `/admin/customers/[id]` | Breadcrumb, customer header card with codes & quick actions, 6-tab navigation (`Overview`, `Orders`, `Measurements`, `Payments`, `Refunds`, `Notes / History`), 4-card financial summary strip, measurement preservation banner, historical orders table. |
| `measurements_historical_versions/` | `/admin/measurements` | Unit indicator, customer/order/garment link bar, measurement entry form (9+ fields + notes), right-column immutable version timeline with `Compare` and `View` modals. |
| `payments_refunds_backups/` | `/admin/payments`, `/admin/refunds`, `/admin/backups` | 4-card financial KPI strip, Record Payment / Issue Refund mode switcher with balance validation, Auditable Transaction History ledger with filter pills, Data Backups & Exports panel. |

---

## 2. Derived Routes (Not Standalone in Stitch, Derived from Same Design System)

| App Router Path | Derived From | Components & Purpose |
|---|---|---|
| `/about` | `mithila_designers_home_desktop` + `bridal_studio` | Editorial brand intro, editable story/philosophy placeholders, tailoring workspace & fabric visuals, boutique values, CTA to collections/contact. No fabricated founding year or claims. |
| `/services` | `mithila_designers_home_desktop` + `bridal_studio` | Owner-confirmed service cards (draft/unconfirmed status configurable via `business_settings` / `services`), exact 50% Bridal + Pre-Pleating banner, enquiry CTAs. |
| `/gallery` | `women_s_collection` + `mithila_designers_home_desktop` | Filterable gallery (`All`, `Blouses`, `Bridal`, `Churidar/Salwar`, `Kurtis`, `Traditional Wear`, `Girls' Wear`, `Kids' Girls' Wear`, `Handwork`) with accessible keyboard-navigable Lightbox modal (Close, Prev, Next). Clearly labelled as reference/sample designs until owner supplies studio photos. |
| `/admin/customers/new` | `universal_search_customers_list` modal + `measurements_historical_versions` form | Full-page customer creation form with required/optional indicators, phone normalization, duplicate phone/name check & warning before creation. |
| `/admin/orders` | `owner_dashboard_overview` + `customer_profile_tabbed` | Full paginated orders table, status/date/garment filters, create/edit order flow. |
| `/admin/orders/[id]` | `customer_profile_tabbed` + `measurements_historical_versions` | Order detail view: customer link, garment & design notes, dates, status transition controls with confirmation for cancel/archive, linked measurement revisions, financial summary, payment/refund history. |
| `/admin/history` | `measurements_historical_versions` timeline + `payments_refunds_backups` table | Chronological audit timeline across customers, orders, measurements, payments, refunds, and backups with entity filters and links. |
| `/admin/settings` | `payments_refunds_backups` + `contact_enquiry` | Owner workspace settings: editable boutique contact details, currency (`INR`), default measurement unit (`inches` / `cm`), configurable order status labels, export preferences, session & password/MFA info. |

---

## 3. Shared Component Architecture

### Public Components (`src/components/public/`)
- `PublicHeader.tsx` — Sticky translucent header (`bg-surface/95 backdrop-blur-md border-b border-light-sand`), brand logo, desktop nav links, active route indicator, `Book an Appointment` CTA, accessible mobile drawer.
- `PublicFooter.tsx` — 4-column Soft Beige footer with editable contact placeholders from `business_settings` / config, collection/studio links, copyright. No discreet admin link in main nav.
- `OfferBanner.tsx` — Reusable 50% OFF Saree Pre-Pleating promotional banner (exact required wording, `Enquire Now` / `Book Bridal Consultation` CTA).
- `GarmentCard.tsx` — `3:4` aspect card with `next/image`, optional status/highlight pill, title, description, and `Enquire` action opening/navigating to enquiry context.
- `EnquiryModal.tsx` & `EnquiryForm.tsx` — Client forms validated with Zod + React Hook Form, backed by `POST /api/enquiries` with rate limiting.
- `GalleryClient.tsx` & `LightboxModal.tsx` — Category filter chips + keyboard-accessible lightbox (`Escape`, `ArrowLeft`, `ArrowRight`, focus trap).
- `MotionReveal.tsx` — Subtle Framer Motion fade/slide wrapper honoring `useReducedMotion()`.

### Admin Components (`src/components/admin/`)
- `AdminShell.tsx` — Fixed/collapsible left sidebar (10 nav items matching Stitch), mobile drawer, sticky top bar with global search trigger, owner badge, and sign-out action.
- `FinancialSummaryStrip.tsx` — Displays Order Total, Payments Received, Refunds Issued, and Outstanding Balance (showing customer credit/overpayment clearly when negative).
- `DataTable.tsx` / `Pagination.tsx` / `StatusBadge.tsx` / `ConfirmDialog.tsx` / `Toast.tsx` — Reusable, keyboard-accessible primitives styled per `DESIGN.md`.
