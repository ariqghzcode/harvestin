---
name: Agri-Marketplace Platform
colors:
  surface: '#f7f9ff'
  surface-dim: '#d1dbe8'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#edf4ff'
  surface-container: '#e4effd'
  surface-container-high: '#dfe9f7'
  surface-container-highest: '#d9e3f1'
  on-surface: '#121d26'
  on-surface-variant: '#40493d'
  inverse-surface: '#27313c'
  inverse-on-surface: '#e8f2ff'
  outline: '#707a6c'
  outline-variant: '#bfcaba'
  surface-tint: '#1b6d24'
  primary: '#0d631b'
  on-primary: '#ffffff'
  primary-container: '#2e7d32'
  on-primary-container: '#cbffc2'
  inverse-primary: '#88d982'
  secondary: '#964900'
  on-secondary: '#ffffff'
  secondary-container: '#fc820c'
  on-secondary-container: '#5e2c00'
  tertiary: '#794b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#9a6100'
  on-tertiary-container: '#ffeedf'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#a3f69c'
  primary-fixed-dim: '#88d982'
  on-primary-fixed: '#002204'
  on-primary-fixed-variant: '#005312'
  secondary-fixed: '#ffdcc6'
  secondary-fixed-dim: '#ffb786'
  on-secondary-fixed: '#311300'
  on-secondary-fixed-variant: '#723600'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f7f9ff'
  on-background: '#121d26'
  surface-variant: '#d9e3f1'
typography:
  display:
    fontFamily: Nunito Sans
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Nunito Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Nunito Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Nunito Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  title-md:
    fontFamily: Nunito Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Nunito Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
  label-md:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
  label-sm:
    fontFamily: Nunito Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  currency-callout:
    fontFamily: Nunito Sans
    fontSize: 22px
    fontWeight: '800'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

The design system establishes a transparent, collaborative agritech bridge between smallholder Indonesian farmers (*petani lokal*) and culinary enterprises (*warung, kafe, katering*). The visual atmosphere combines agricultural groundedness with modern transactional efficiency. The platform rejects generic tech abstraction in favor of organic warmth, high legibility, and physical clarity.

### Personality & Emotional Response
- **Fresh & Grounded:** Clean vegetal greens paired with warm cream canvas tones evoke the crispness of harvested produce and fertile soil.
- **Trustworthy & Dependable:** High-contrast data presentation, crisp borders, and zero clutter ensure both rural suppliers and urban food buyers transact with confidence.
- **Approachable & Fair:** Soft geometry, warm accents, and humanized Indonesian terminology demystify commercial harvest allocation. Never use the word "slot"; use terms such as *porsi*, *kuota*, or *alokasi panen*.

### Design Movement
- **Modern Agrarian Tactility:** A clean, airy design movement grounded in warm off-white surfaces (`#FAF8F2`), crisp white card containers (`#FFFFFF`), subtle borders, and vivid status-driven indicators. Interfaces emphasize spacious tabular structures, high-contrast metric callouts (e.g., `RpXX.000/kg`), and flat vegetable glyphs rather than heavy, distracting stock photography.

## Colors

The palette is light-mode exclusive, pairing fresh foliage tones with warm sunlit accents and a natural cream foundation.

### Palette Hierarchy
- **Canvas & Background (`#FAF8F2`):** Soft cream background providing an organic, paper-like warmth that prevents eye strain during prolonged ledger and booking reviews.
- **Surface (`#FFFFFF`):** Pure white used for elevated cards, forms, dialogs, and interactive containers.
- **Primary Green (`#2E7D32`):** Brand anchor. Used for primary CTA buttons, active harvest availability states, selected navigation, and success milestones.
- **Secondary Orange (`#F57C00`):** Energetic accent reserved for *early bird* discounts, special harvest drops, and promotional highlights.
- **Neutral Charcoal (`#1F2933`):** Primary text and data numbers for maximum readability against white and cream surfaces.
- **Secondary Neutral (`#4B5563`):** Labels, secondary descriptions, metadata, and structural subheads.
- **Muted Neutral (`#6B7280`):** Supporting metadata, timestamps, disabled indicators, and structural placeholder text.
- **Borders & Dividers (`#E5E7EB` / `#E2E8F0`):** Delicate outline borders to keep white cards distinct against the cream background.

### Semantic Status Matrix
- **Tersedia (Available):** Text `#2E7D32`, Background `#E8F5E9`, Border `#C8E6C9`
- **Hampir Penuh (Near Capacity):** Text `#F59E0B`, Background `#FEF3C7`, Border `#FDE68A`
- **Penuh (Fully Booked):** Text `#DC2626`, Background `#FEE2E2`, Border `#FECACA`
- **Selesai (Completed / Harvest Ended):** Text `#6B7280`, Background `#F3F4F6`, Border `#E5E7EB`

## Typography

The type scale relies on `Nunito Sans` across all display, body, and UI label tiers. Its open counters and gently rounded terminal geometry produce a clean, humanistic tone without sacrificing data density.

### Typographic Hierarchy & Usage Rules
- **Minimum Body Size:** Standard body reading text is strictly set to `16px` (1rem) for effortless readability in business environments.
- **Pricing & Currency Formats:** Currency notations follow standard Indonesian formatting (`RpXX.000/kg`). The integer price uses `currency-callout` (`22px`, Weight 800) in `#1F2933` or `#2E7D32` to command visual priority.
- **Badges and Status Labels:** Status chips, geographical tags (e.g., *Pangalengan, Lembang*), and harvest dates utilize `label-md` or `label-sm` with tight vertical metrics and slight letter spacing for instant scanning.

## Layout & Spacing

The layout is built for 1440px desktop displays, strictly constrained to a centered 1200px max-width content container.

### Grid Architecture
- **Desktop Grid:** 12-column layout with fixed gutters of `24px` (`1.5rem`) and outer canvas side margins of `32px` (`2rem`) minimum when screen scaling down from 1440px.
- **Card Spans:**
  - Harvest catalog items span 4 columns (3 cards per row across the 1200px container).
  - Detailed reservation modals and summary drawers utilize 8-column layouts.
  - Farmer profile summaries and filter bars occupy a persistent 3-column sticky sidebar, leaving 9 columns for listing streams.

### Spacing Principles
- Component gaps strictly utilize multiples of `0.25rem` (4px / 8px / 16px / 24px / 32px / 48px).
- Vertical rhythm between page sections maintains `space-2xl` (`3rem`), while intra-card padding adheres consistently to `space-lg` (`1.5rem`).

## Elevation & Depth

Visual hierarchy uses tonal surface layering combined with soft, low-contrast ambient shadows to maintain a tactile, natural appearance against the cream canvas.

### Depth Layers
- **Ground (`#FAF8F2`):** Base canvas layer. Flat, zero elevation.
- **Level 1 (Cards & Inputs - `#FFFFFF`):** Bounded by a 1px solid stroke (`#E5E7EB`) and an ambient shadow: `0 2px 8px -2px rgba(31, 41, 51, 0.05), 0 1px 4px -1px rgba(31, 41, 51, 0.03)`.
- **Level 2 (Hovered Cards & Dropdowns):** Subtle upward lift with border shift (`#CBD5E1`) and deepened shadow: `0 8px 24px -4px rgba(31, 41, 51, 0.08), 0 2px 6px -2px rgba(31, 41, 51, 0.04)`.
- **Level 3 (Modals & Confirmation Sheets):** High focus overlay: `0 16px 36px -6px rgba(31, 41, 51, 0.14), 0 4px 12px -2px rgba(31, 41, 51, 0.06)`.

Borders ensure that white surfaces never blend into the cream background, even on uncalibrated commodity monitors used in kitchens and warehouse offices.

## Shapes

The design system employs a multi-tiered corner radius scheme tailored to structural role and interaction scale.

### Radius Application Hierarchy
- **Cards & Major Panels:** `16px` (`rounded-2xl`). Delivers a friendly, approachable aesthetic for product containers and harvest manifests.
- **Form Inputs, Dropdowns & Primary Buttons:** `12px`. Crisp, functional, and ergonomically balanced for desktop pointer interactions.
- **Chips, Badges, Status Tags & Progress Bar Tracks:** `9999px` (`pill-shaped` / `rounded-full`). Delivers maximum contrast against rectangular cards, instantly signifying clickable filters or glanceable status data.

## Components

### Buttons
- **Primary CTA:** Solid `#2E7D32` background with `#FFFFFF` text, 12px border radius, 44px minimum touch height, `padding: 0 1.5rem`. Hover state transitions to `#256628`.
- **Accent / Early Bird CTA:** Solid `#F57C00` background with `#FFFFFF` text. Used exclusively for limited-time pre-orders and time-sensitive harvest commitments.
- **Secondary / Outlined:** `#FFFFFF` background with 1px border `#2E7D32`, text `#2E7D32`. Hover fills with `#E8F5E9`.
- **Disabled State:** Background `#F3F4F6`, border `#E5E7EB`, text `#9CA3AF`, cursor `not-allowed`.

### Filter Chips
- **Geometry:** Pill-shaped (`rounded-full`), height 36px, `padding: 0 1rem`.
- **Inactive State:** Background `#FFFFFF`, 1px border `#E5E7EB`, text `#4B5563`.
- **Active State:** Background `#E8F5E9`, 1.5px border `#2E7D32`, text `#2E7D32`, weight 700. Includes flat vegetable or category glyph prefix (e.g., cabai, tomat, kubis).

### Harvest Capacity Progress Bar
- A dedicated indicator showing remaining harvest quota (in kg) versus total anticipated yield:
  - **Track:** 8px height, `rounded-full`, background `#F3F4F6`.
  - **Fill:** Smooth progress fill reflecting capacity thresholds:
    - *Normal (>30% kuota tersisa):* Fill `#2E7D32`.
    - *Hampir Penuh (<30% kuota tersisa):* Fill `#F59E0B`.
    - *Penuh (100% dialokasikan):* Fill `#DC2626`.
  - **Label Grouping:** Accompanied by inline data: "Tersisa: **150 kg** dari 500 kg" and percentage allocation.

### Harvest Listing Card
- **Container:** Background `#FFFFFF`, border 1px `#E5E7EB`, radius 16px, padding `1.5rem`.
- **Header:** Farm origin badge (e.g., *Lembang, Kab. Bandung*) aligned with agricultural category glyph and semantic status chip (*Tersedia* / *Hampir Penuh*).
- **Body Content:** Crop title (e.g., *Tomat Beef Super*), farmer/kelompok tani name, and estimated harvest date (*Estimasi Panen: 14 - 18 Nov*).
- **Capacity Metric:** Embedded Harvest Capacity Progress Bar.
- **Footer:** Two-column split containing:
  - Price and minimum order: "**Rp14.000**/kg" with subtext "Min. pemesanan: 25 kg".
  - Booking action button: "Pesan Porsi Panen".

### Form Inputs & Selection
- **Text & Numeric Inputs:** Height 44px, 12px radius, 1px border `#D1D5DB`, background `#FFFFFF`, text `#1F2933`. Focus ring: 2px `#2E7D32` with 2px offset.
- **Checkboxes & Radios:** 20px box with 4px border radius for checkboxes; circular for radios. Active fill `#2E7D32` with white checkmark glyph.

### Footnote Badge & Simulation Markers
- **Data Simulation Flag:** Pinned to footer and mock analytics modules: Pill-shaped badge, background `#F3F4F6`, border 1px `#E5E7EB`, text `#6B7280`, label: `Data simulasi`.
- **Glyphs & Iconography:** Flat, monoline or duotone vector glyphs depicting Indonesian vegetable staples (cabai keriting, kentang granola, bawang merah). No cluttered, unvetted photography.