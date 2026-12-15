# Uli Design System

> **Uli — Private QR Return Tags.** **Uli** (Bisaya for "go home" or "return") is a privacy-first web app for printable QR return tags. Owners print free QR tags; anyone who finds a tagged item scans it and messages the owner anonymously.
>
> Stack: Next.js (App Router) · Tailwind CSS v4 · shadcn/ui · Lucide icons
> Version: 2.0 · December 2026 (Warm Stationery & Craft)
>
> **2.0 changes:** Warm Linen (`#F8F5EF`) & Cotton Paper (`#FFFDFA`) light surfaces and Warm Charcoal (`#15171A`) dark surfaces · richer Dusty Denim primary (`#3B5F82` / `#8FB4D9`) · `--surface-warm` and `--honey-accent` tokens · `Fraunces` editorial display serif (`preload: false`) paired with `Plus Jakarta Sans` and `JetBrains Mono` · Soft UI Evolution multi-layer shadows + subtle dot-grid craft texture · `components/illustrations.tsx` two-tone SVG illustration kit · tactile `active:scale-[0.98]` button press, interactive card lift, and calm living Lost Mode pulse dot (disabled under `prefers-reduced-motion`).
> **1.2 changes:** dark `destructive` fixed (old value failed as error text, 3.36:1) · chat bubbles are sender-relative with token-based text color · Plus Jakarta Sans loads as one variable file; JetBrains Mono no longer preloads on every route · dark-mode mechanism specified · shadow and type-scale tokens added to `@theme` · dark badge colors, safe-area and photo-metadata rules added.

---

## 1. Brand principles

1. **Trust at first glance.** A finder decides in about three seconds whether the page is safe. Every screen must look calm, official and honest, never like an ad or a scam.
2. **One clear action.** Each screen has one primary action. On the finder page it is "Message the owner." Everything else is secondary.
3. **Private by default.** The design never shows names, numbers or locations unless a person chose to share them. Privacy is stated in plain words where it matters.
4. **Light enough for any phone.** Designed for a low-end Android phone on slow mobile data, held in one hand.
5. **Warm, not cute.** Friendly like a helpful neighbor returning your things. Not corporate, not childish.

---

## 2. Color

The palette pairs a livelier **dusty denim** (`#3B5F82` light / `#8FB4D9` dark) with **warm linen** (`#F8F5EF`) and **cotton paper** (`#FFFDFA`) surfaces, grounded by **warm charcoal** (`#15171A`) in dark mode and a **honey** accent reserved for rewards and subtle stationery warmth. Red appears only for destructive actions and errors, never as a brand color.

Every text/background pair below was checked against WCAG 2.2 AA (4.5:1 for text, 3:1 for form field borders).

### 2.1 Brand scales

| Token | Dusty blue (primary) | Fog (neutral) | Honey (reward accent) |
| --- | --- | --- | --- |
| 50 | `#F3F6F9` | `#F8F5EF` | `#FBF7EF` |
| 100 | `#E6EEF5` | `#EFECE5` | `#F6E9CE` |
| 200 | `#CCD9E6` | `#E4DFD5` | `#E9D6B4` |
| 300 | `#8FB4D9` | `#CBD1D8` | `#E9C98A` |
| 400 | `#7F9DBA` | `#A8A59E` | `#D69E36` |
| 500 | `#5F80A1` | `#757068` | `#B88A3A` |
| 600 | `#3B5F82` | `#595651` | `#946C25` |
| 700 | `#2E4D6B` | `#3F4650` | `#6E4B11` |
| 800 | `#284460` | `#25282E` | `#523B10` |
| 900 | `#1E2E3E` | `#1E2226` | `#3A2A0B` |
| 950 | `#111E2B` | `#15171A` | `#2C2415` |

### 2.2 Semantic tokens

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F8F5EF` | `#15171A` | Page background (warm linen / warm charcoal) |
| `surface` (`card`) | `#FFFDFA` | `#1C1F24` | Cards, sheets, chat area (cotton paper) |
| `surface-warm` | `#F3EFE6` | `#202328` | Subtle warm hover & tinted craft surfaces |
| `foreground` | `#1E2226` | `#F3F0EA` | Primary text |
| `muted-foreground` | `#595651` | `#A8A59E` | Secondary text, captions |
| `muted` | `#EFECE5` | `#25282E` | Subtle fills, skeletons |
| `primary` | `#3B5F82` | `#8FB4D9` | Primary buttons, links, focus |
| `primary-foreground` | `#FFFDFA` | `#111E2B` | Text on primary |
| `primary-hover` | `#2E4D6B` | `#ABC8E5` | Primary hover/pressed |
| `accent` (soft primary) | `#E6EEF5` | `#212E3B` | Selected rows, soft highlights, owner chat bubble tint |
| `accent-foreground` | `#284460` | `#CFE0F0` | Text on accent |
| `reward` | `#F6E9CE` bg / `#6E4B11` text | `#2C2415` bg / `#ECC87D` text | Reward notes only |
| `honey-accent` | `#D69E36` | `#E0B25A` | Decorative stationery & illustration highlights |
| `success` | `#E2F0E6` bg / `#26613D` text | `#16271D` bg / `#8AD0A2` text | Returned status, confirmations |
| `warning` | `#F8ECD2` bg / `#7A5110` text | `#2C2415` bg / `#E5C175` text | Cautions, safety tips (dark bg equals `reward`: the icon and label tell them apart, and the two never share a view) |
| `lost` | `#FCE9E1` bg / `#9B3B1A` text | `#301D16` bg / `#F0A688` text | "Reported lost" status |
| `destructive` | `#B9281D` | `#F87171` | Delete, disable, error text, icons and borders |
| `destructive-foreground` | `#FFFDFA` | `#15171A` | Text on a destructive button |
| `border` | `#E4DFD5` | `#2E3238` | Dividers, card outlines (decorative) |
| `input` | `#757068` | `#848078` | Form field borders (meets 3:1) |
| `ring` | `#3B5F82` | `#8FB4D9` | Focus ring |

**Checked contrast (selected):** primary-fg on primary `6.58:1` · primary on background `6.14:1` · body text on background `14.71:1` · secondary text on card `7.19:1` · accent-fg on accent `8.59:1` · reward text on reward bg `6.52:1` · lost text on lost bg `5.89:1` · success text on success bg `6.24:1` · warning text on warning bg `5.95:1` · dark-mode primary button text `7.79:1` · dark-mode secondary text on surface `6.72:1` · input border on card `4.84:1` · error text on card `6.11:1` · dark error text on card `5.97:1` · dark input border on card `4.20:1`.

In dark mode, light-tinted fills (`primary`, `destructive`) always carry **dark** foreground text. White on dark `primary` is only `2.05:1`, so never hardcode white text: use the `*-foreground` token.

### 2.3 Color rules

- Dusty blue is for **action and trust**: primary buttons, links, focus rings, the logo.
- Keep it calm: large areas use fog neutrals and white; dusty blue appears mostly on the one main button and small accents.
- Honey is for **rewards only**. Do not use it for warnings in the same view as a reward.
- Status is **never shown by color alone**. Every badge has a text label and an icon.
- The finder page uses at most three colors: background, primary and foreground (plus honey if a reward is set).

---

## 3. Typography

| Role | Font | Weights | Source |
| --- | --- | --- | --- |
| Display & editorial headings | **Fraunces** (`SOFT` 50, `opsz` 72) | Variable (`normal`, `italic`) | Google Fonts, self-hosted via `next/font` (`preload: false`) |
| UI and content | **Plus Jakarta Sans** | 400, 500, 700 | Google Fonts, self-hosted via `next/font` |
| Tag codes & stamp labels | **JetBrains Mono** | 500 | Google Fonts, self-hosted via `next/font` (`preload: false`) |

Load the **Latin subset only** with `display: "swap"`. Plus Jakarta Sans is a variable font: load it **once as the variable file** (no `weight` array), which covers 400, 500 and 700 in one download. Both `Fraunces` and `JetBrains Mono` use `preload: false` so the finder page (`/t/[code]`) downloads Plus Jakarta Sans only (see 12.2).

### 3.1 Type scale (mobile first)

| Token | Size / line height | Weight | Letter spacing | Use |
| --- | --- | --- | --- | --- |
| `display` | 40 / 44 (56 / 60 on ≥1024px) | 700 | -0.02em | Landing hero only |
| `h1` | 30 / 36 | 700 | -0.015em | Page titles, item name on finder page |
| `h2` | 24 / 30 | 700 | -0.01em | Section titles |
| `h3` | 20 / 28 | 700 | 0 | Card titles |
| `h4` | 17 / 24 | 500 | 0 | Sub-headings, list titles |
| `body-lg` | 18 / 28 | 400 | 0 | Owner's message on finder page |
| `body` | 16 / 24 | 400 | 0 | Default text (never smaller on mobile) |
| `label` | 15 / 20 | 500 | 0 | Buttons, form labels |
| `small` | 14 / 20 | 400 | 0 | Helper text, timestamps |
| `caption` | 13 / 18 | 500 | 0.01em | Badges, legal notes (never for essential info) |
| `code` | 16 / 24 mono | 500 | 0.08em | Tag codes, e.g. `7KQM-2XPA` |

### 3.2 Typography rules

- Sentence case everywhere ("Message the owner", not "Message The Owner").
- Maximum line length about 65 characters for paragraphs.
- Numbers in prices and counts use tabular figures (`font-variant-numeric: tabular-nums`).

---

## 4. Layout and spacing

### 4.1 Spacing scale (4px base)

| Token | px | Typical use |
| --- | --- | --- |
| `space-1` | 4 | Icon-to-text gap in badges |
| `space-2` | 8 | Tight stacks |
| `space-3` | 12 | Input padding (vertical) |
| `space-4` | 16 | Default gap; mobile page padding |
| `space-5` | 20 | Card padding (mobile) |
| `space-6` | 24 | Card padding (desktop); section gaps inside cards |
| `space-8` | 32 | Between content groups |
| `space-12` | 48 | Between landing sections (mobile) |
| `space-20` | 80 | Between landing sections (desktop) |

### 4.2 Breakpoints

| Name | Min width | Layout |
| --- | --- | --- |
| base | 0 | Single column, 16px side padding |
| `sm` | 640px | Single column, 24px padding |
| `md` | 768px | Dashboard gets a two-column grid |
| `lg` | 1024px | Landing page multi-column sections; dashboard sidebar |
| `xl` | 1280px | Max content width 1120px, centered (landing page: 1280px) |

The finder page and chat stay a **single centered column, max 480px wide**, at every breakpoint.

### 4.3 Radius and elevation

| Token | Value | Use |
| --- | --- | --- |
| `radius-sm` | 8px | Badges, small inputs |
| `radius` (base) | 12px | Buttons, inputs, cards |
| `radius-lg` | 16px | Sheets, dialogs, hero cards |
| `radius-full` | 9999px | Avatars, pills, chat bubbles' outer corners |
| `shadow-sm` | `0 1px 2px rgb(30 34 38 / 0.05), 0 2px 6px -1px rgb(30 34 38 / 0.04)` | Cards on background |
| `shadow-md` | `0 2px 4px rgb(30 34 38 / 0.05), 0 8px 20px -4px rgb(30 34 38 / 0.08)` | Dialogs, sticky bottom bars |
| `shadow-card-hover` | `0 4px 8px rgb(30 34 38 / 0.06), 0 12px 24px -6px rgb(30 34 38 / 0.10)` | Interactive cards on hover |
| `shadow-sticker` | `0 2px 6px rgb(30 34 38 / 0.08), 0 10px 22px -6px rgb(30 34 38 / 0.14)` | Printed `TagSticker` cutouts |

Style is **Soft UI Evolution**: warm multi-layer cardstock shadows, subtle 1px inner top highlights, and a faint dot-grid cutting-mat texture (`.bg-dot-grid`) for craft stages — no heavy drop shadows, no neon gradients, no glassmorphism. Dark mode drops shadows (`dark:shadow-none`) and relies on surface color and borders.

---

## 5. Iconography and illustration

### 5.1 Icons

- **Lucide** icons only. Stroke width **1.75**; sizes **16** (inline), **20** (buttons, inputs), **24** (navigation, empty states).
- Icons inherit `currentColor`. Decorative icons get `aria-hidden="true"`; icon-only buttons get an `aria-label`.

| Meaning | Lucide icon |
| --- | --- |
| Message the owner | `MessageCircle` |
| Share location | `MapPin` |
| Add photo | `Camera` |
| Privacy / trust | `ShieldCheck` |
| Lost mode | `AlertCircle` |
| Returned | `CircleCheck` |
| Reward | `Gift` |
| Tag | `Tag` |
| Download PDF | `Download` |
| Scan | `ScanLine` |
| Disabled | `CircleSlash` |
| Avatar placeholder | `User` |

### 5.2 Illustration

- Simple, flat two-tone illustrations of **tagged everyday items** and stationery craft moments live in [`components/illustrations.tsx`](file:///home/kurt/PROJECT/hobby/uli-app/components/illustrations.tsx): `BackpackTagIllustration`, `KeysTagIllustration`, `TumblerTagIllustration`, `EmptyTagsIllustration`, and `EmptyInboxIllustration`.
- Built with semantic CSS tokens (`var(--primary)`, `var(--accent)`, `var(--honey-accent)`, `var(--card)`, `var(--foreground)`) so they automatically adapt to Light and Dark mode with zero image network weight.
- No stock photos of people, no realistic faces, no clip-art mascots.
- **The tag is the signature.** The on-screen sticker (`TagSticker`, the printed sticker of 7.6 drawn in the UI) is the one recurring visual anchor: the landing page shows its QR-only `mark` on large drawn items (`components/landing/journey-art.tsx`), and the finder page shows its QR-only `mark` beside the opening line. It is always black on white, in both themes, because that is what the real sticker looks like. Its QR pattern is decorative and does not scan.

### 5.3 Logo usage

- Wordmark "uli" in Plus Jakarta Sans 700, lowercase, dusty blue 600 on light and dusty blue 300 on dark.
- Mark: two dusty blue hands cupping a honey luggage tag with a QR on it (`public/uli-logo-1.svg`). It sits left of the wordmark at 32px.
- Minimum clear space equal to the height of the letter "u". Never place the logo on busy photos.

---

## 6. Components

All components map to shadcn/ui primitives. Every interactive component has these states: **default, hover, focus-visible, active, disabled, loading** (where relevant) and **error** (for inputs).

### 6.1 Global interaction rules

- **Touch targets:** at least **44 × 44px**.
- **Focus ring:** 2px `ring` color with a 2px offset in the background color; always visible on keyboard focus.
- **Disabled:** 50% opacity, `cursor-not-allowed`, no hover change.
- **Loading:** keep the button's width, replace the icon with a spinner, keep the label (e.g. "Sending…").
- **Spacing between targets:** at least 8px between adjacent tappable elements.
- **Motion:** 150ms ease-out for color, border, and tactile `active:scale-[0.98]` button press; 200ms for sheets, dialogs, and interactive card hover lift; 320ms `rise-in` for entrances. The landing page has one signature motion, the cut-line route (7.5). Lost Mode badges use a calm 2.4s breathing pulse dot (`animate-lost-pulse`). Respect `prefers-reduced-motion`.
- **Sticky bottom bars** (chat composer, mobile action bars): add `padding-bottom: env(safe-area-inset-bottom)` and set `scroll-padding-bottom` on the scroll container to the bar's height, so a focused field is never hidden behind the bar (WCAG 2.2, 2.4.11 Focus Not Obscured). The viewport meta includes `viewport-fit=cover`.

### 6.2 Button (`Button`)

| Variant | Light | Dark | Use |
| --- | --- | --- | --- |
| `primary` | bg `#3B5F82`, text `#FFFDFA`; hover `#2E4D6B` | bg `#8FB4D9`, text `#111E2B`; hover `#ABC8E5` | The one main action |
| `secondary` | bg `#FFFDFA`, 1px `input` border, text foreground; hover `surface-warm` | bg surface, border `input`; hover `surface-warm` | Second action ("Share my location") |
| `ghost` | transparent, text foreground; hover `muted` | hover `muted` | Tertiary actions, toolbars |
| `link` | text `#3B5F82`, underline on hover | text `#8FB4D9` | Inline links |
| `destructive` | bg `#B9281D`, text `#FFFDFA` | bg `#F87171`, text `#15171A`; hover `#FCA5A5` | Delete tag, disable tag |

Sizes: `sm` 36px height (desktop toolbars only), `md` **48px** (default), `lg` 56px (finder page main action, full width on mobile).

### 6.3 Inputs (`Input`, `Textarea`, `Label`)

- Height 48px, radius 12px, 1px `input` border, 16px text (prevents iOS zoom).
- Label above the field, `label` style; helper text below in `small` muted.
- Error: border `destructive`, an `AlertCircle` icon and message below. Never rely on red alone.
- Character counter on the finder message field (max 500).

### 6.4 Card (`Card`)

- Surface color (`--card`), 1px `border`, radius 12px, `shadow-sm` and subtle cardstock inner highlight (`ring-white/60` light / `ring-white/[0.04]` dark) in light mode.
- Optional `interactive` prop adds hover lift (`-translate-y-0.5`), `--shadow-card-hover`, and subtle primary border tint.
- Padding 20px mobile, 24px desktop.

### 6.5 Status badge (`Badge`)

| Status | Light (bg / text) | Dark (bg / text) | Icon | Label |
| --- | --- | --- | --- | --- |
| Active | `#E6EEF5` / `#284460` | `#212E3B` / `#CFE0F0` | `Tag` | Active |
| Lost | `#FCE9E1` / `#9B3B1A` | `#301D16` / `#F0A688` | `AlertCircle` (+ calm pulse dot) | Lost |
| Returned | `#E2F0E6` / `#26613D` | `#16271D` / `#8AD0A2` | `CircleCheck` | Returned |
| Unclaimed | `#EFECE5` / `#595651` | `#25282E` / `#A8A59E` | `ScanLine` | Unclaimed |
| Disabled | `#E4DFD5` / `#595651` | `#2E3238` / `#A8A59E` | `CircleSlash` | Disabled |

Pill shape, `caption` text, 4px icon gap, height 24px.

### 6.6 Banners and alerts (`Alert`)

- **Reported lost banner** (finder page): lost colors, `AlertCircle`, text "The owner has reported this item as lost."
- **Reward note:** honey reward colors, `Gift` icon, e.g. "Reward offered: ₱300."
- **Safety tip** (chat): warning colors, `ShieldCheck`, "Meet in a public place, like a guard post or a store."
- **Privacy note:** accent background, `ShieldCheck`, "Your contact details stay private."

### 6.7 Dialog, Sheet and Toast

- On mobile, use a **bottom sheet** (`Drawer`) instead of a centered dialog.
- Triggered secondary forms (such as change email, confirmations, and quick-edit forms) open in a bottom `Drawer` on mobile (`< 768px`) and a centered `Dialog` on desktop (`>= 768px`), rather than expanding inline inside a card. If the form has unsaved input, tapping outside, swiping down, or pressing Escape must prompt `"Discard changes?"` instead of discarding input silently.
- Dialogs: radius 16px, max width 440px, one primary and one secondary action, primary on the right (desktop) or on top (mobile stack).
- Toasts: bottom center on mobile, bottom right on desktop; auto-dismiss after 4 seconds; never the only place a critical message appears.

### 6.8 Chat (`ChatBubble`, `ChatComposer`)

- Bubbles are **sender-relative**, the same for owner and finder:
  - **Your bubble:** `primary` bg, `primary-foreground` text, aligned right.
  - **Their bubble:** surface bg with `border`, foreground text, aligned left.
- The message list is `role="log"` with `aria-live="polite"`, so new messages are announced.
- Radius 16px with the corner nearest the sender at 4px.
- Timestamp in `small` muted below each group of messages.
- Names are never shown: labels are "You", "Owner" and "Finder".
- Composer: sticky bottom bar (safe-area rules in 6.1), 48px input, `Camera` and `MapPin` icon buttons, primary send button.
- **Photos:** strip EXIF and GPS metadata from every uploaded photo, owner's and finder's, before it is stored. A photo must never leak a location the person did not choose to share.
- Location messages render as a small card with "Shared location" and an "Open in Maps" link, not an embedded map (saves data).

### 6.9 Empty states and skeletons

- Empty state: 24px icon or a small illustration, an `h4` title, one sentence of help and one action. Example: "No tags yet. Download your first sheet of tags to get started." + `Download tags`.
- Skeletons use `muted` with a slow 1.5s pulse; disabled under reduced motion.

### 6.10 Avatar placeholder

- Circle with a neutral icon (`User`) on `muted`. Never initials (they reveal names).

---

## 7. Key screens

### 7.1 Finder page (`/t/[code]`), the most important screen

Single column, max 480px, no navigation bar, no cookie banners covering content, no ads.

```
┌──────────────────────────────┐
│ uli                What is this? │  ← small header: logo + text link
├──────────────────────────────┤
│ [Reported lost banner]        │  ← only if lost mode is on
│                               │
│  [ item photo, 4:3, optional ]│
│                               │
│  Black Jansport backpack      │  ← h1
│  "My school ID and notes are  │  ← body-lg, owner's message
│   inside. Thank you!"         │
│                               │
│  [Gift] Reward offered: ₱300  │  ← reward note, only if set
│                               │
│  ┌──────────────────────────┐ │
│  │ [MessageCircle] Message   │ │  ← primary, lg, full width
│  │ the owner                 │ │
│  └──────────────────────────┘ │
│  ┌──────────────────────────┐ │
│  │ [MapPin] Share my location│ │  ← secondary, full width
│  └──────────────────────────┘ │
│                               │
│  [ShieldCheck] Your contact   │  ← privacy note
│  details stay private.        │
│                               │
│  You scanned an Uli tag.      │  ← trust note, small, muted
│  uli.vercel.app · How it works│
└──────────────────────────────┘
```

Rules:
- The primary button is visible without scrolling on a 360 × 640 screen when there is no photo; with a photo, keep the photo at most 40% of the viewport height.
- The finder never needs an account. The message form opens in a bottom sheet with one textarea, an optional photo button and "Send."
- After sending: a full-screen confirmation with `CircleCheck`, "Thanks for helping! The owner has been notified.", and a link to continue the chat.

### 7.2 Anonymous chat (`/c/[id]`)

- Header: item name and status badge; no personal details.
- Safety tip banner pinned at the top until dismissed.
- Owner sees a "Mark as returned" secondary button in the header.

### 7.3 Claim a tag

Four short steps with a progress indicator ("Step 2 of 4"):
1. "This tag isn't linked yet." + `Claim this tag` (primary)
2. Sign in (email magic link or Google)
3. Name the item (required) and add a photo (optional)
4. Personal message and reward note (both optional) → `Finish`

### 7.4 Owner dashboard

- Mobile: list of tag cards (item name, status badge, last scan time, overflow menu).
- Desktop: table with the same columns plus actions.
- Top actions: `Download tags` (primary), `Add item` (secondary).
- Each tag card: lost-mode `Switch` with the label "Lost mode", never just a toggle.

### 7.5 Landing page

One lost tumbler travels down the page along the dashed cut line from the printed sheet until it stands on a table at home. Copy says "sticker", not "tag".

Sections in order:
1. **Hero:** headline "Lost things can find their way home" across the full width (`clamp(2.625rem, 8vw, 7.25rem)`, landing only), copy and buttons `Make your stickers` (primary) and `Found something?` (secondary), then three moments joined by the line: the tagged tumbler, the finder page, the owner's messages.
2. **Back where it belongs:** the line ends behind the tumbler, standing on a table with a tagged ID and earbuds case, with the chat's "marked as returned" state.
3. **Print, stick, scan:** a printed sheet, three numbered steps, and the demo video with native controls. It never autoplays.
4. **Privacy:** what finders see vs. what stays private.
5. **For finders:** link to `/found`.
6. **FAQ:** accordion (`Accordion`).
7. **Closing:** tagged laptop and backpack on a dusty blue 200 band (`accent` in dark mode), with the sign-up button.
8. **Footer:** how it works, guide, privacy, found something, FAQ, sign in.

**Motion:** the line is the only animation. It draws once in the hero (1.4s), then follows the scroll to the tumbler. It is fully drawn from the start under reduced motion, and the scroll part is static in browsers without scroll-driven animations. Below 1024px the line draws as the page scrolls, with a small sticker riding its tip 60% down the screen, around the phone and messages, to the tumbler. It retracts on scrolling back. Without support or under reduced motion, the line is fully drawn and the riding sticker is hidden.

**Example data:** the tumbler, note, reward and messages are illustrative. Never add invented testimonials or usage numbers.

### 7.6 Printable tag sticker (PDF)

```
┌─────────────────────┐
│   ┌─────────────┐   │
│   │             │   │
│   │   QR CODE   │   │   QR error correction: Q (25%)
│   │             │   │   Quiet zone: 4 modules
│   └─────────────┘   │
│     7KQM-2XPA       │   ← JetBrains Mono 500
│ Scan to return · uli│   ← Plus Jakarta Sans 500
└─────────────────────┘
```

- Sizes: **S 30 mm** (compact layout without URL, 35/page), **M 40 mm** (default, 20/page), **L 55 mm** (12/page) square stickers on A4 with dashed cut lines and a `"Print at 100% (Actual size)"` footer.
- Pure black on white; must print well on any black-and-white printer. No color is required to scan.
- Tag codes use **Crockford Base32** (no `I`, `L`, `O`, `U`) shown as `XXXX-XXXX` so people can type them when the QR is damaged.
- Footer line on each sheet: "Stick on a clean, flat surface. Cover with clear tape for extra durability."

---

## 8. Accessibility

- Target **WCAG 2.2 AA** on every screen.
- Minimum touch target 44 × 44px; minimum body text 16px.
- Visible focus on every interactive element; logical tab order; skip link on the landing page.
- Works at 200% zoom and in landscape without horizontal scrolling.
- Every image has `alt` text; item photos default to the item name.
- Status always uses text plus icon, never color alone.
- Form errors are announced (`aria-live="polite"`) and linked to fields (`aria-describedby`).
- Respect `prefers-reduced-motion` and `prefers-color-scheme`. The theme follows the system by default (see 12.1); set `color-scheme: light dark` so native controls and scrollbars match.

---

## 9. Performance budget

| Page | JavaScript | Fonts | Images | LCP target (mid-range Android, 4G) |
| --- | --- | --- | --- | --- |
| Finder page | < 100 KB | 1 family (one variable file), Latin subset | Item photo ≤ 80 KB (WebP/AVIF, 800px max) | < 2.5 s |
| Chat | < 150 KB | Same | Photos lazy-loaded, ≤ 120 KB | < 2.5 s |
| Landing | < 200 KB | 2 families | Illustrations as SVG | < 2.5 s |

- The finder page is server-rendered and cached at the edge; no animation libraries, no analytics scripts that block rendering.
- No embedded maps anywhere; locations open in the phone's map app.

---

## 10. Voice and tone

Short, warm, plain English. Speak to one person. Reassure about privacy at the moments people worry.

| Moment | Say | Avoid |
| --- | --- | --- |
| Finder lands | "You found something that belongs to someone. Help them get it back." | "Lost item detected!" |
| Main action | "Message the owner" | "Contact" / "Submit" |
| Privacy | "Your contact details stay private." | "We value your privacy." |
| After sending | "Thanks for helping! The owner has been notified." | "Message sent successfully." |
| Lost mode | "The owner has reported this item as lost." | "ALERT: LOST ITEM" |
| Safety | "Meet in a public place, like a guard post or a store." | Long safety disclaimers |
| Error | "That didn't send. Check your connection and try again." | "Error 500" |
| Empty dashboard | "No tags yet. Download your first sheet of tags to get started." | "Nothing here." |

---

## 11. Do's and don'ts

**Do**
- Keep one primary button per screen.
- State privacy in plain words where people worry.
- Test every screen on a 360px-wide Android phone with throttled 4G.
- Use the honey reward color only when a reward is set.
- Show the app's domain on the finder page so finders can trust it.

**Don't**
- Don't use red or flashing elements to grab attention.
- Don't show owner names, initials, numbers, schools or addresses on the finder page.
- Don't add ads, pop-ups or sign-up walls for finders.
- Don't use gradients, glassmorphism or heavy shadows.
- Don't embed maps or autoplay media.
- Don't shrink text below 16px to fit content on mobile.

---

## 12. Implementation reference

### 12.1 `app/globals.css` (Tailwind v4 + shadcn/ui)

```css
@import "tailwindcss";

/* Dark mode follows the system setting: no JS, no flash of the wrong theme.
   If a manual theme toggle is added later, switch to next-themes
   (attribute="class", defaultTheme="system") and a class-based variant. */
@custom-variant dark (@media (prefers-color-scheme: dark));

:root {
  color-scheme: light dark;
  --radius: 0.75rem;

  --background: #F8F5EF;
  --foreground: #1E2226;
  --card: #FFFDFA;
  --card-foreground: #1E2226;
  --popover: #FFFDFA;
  --popover-foreground: #1E2226;
  --primary: #3B5F82;
  --primary-foreground: #FFFDFA;
  --primary-hover: #2E4D6B;
  --secondary: #FFFDFA;
  --secondary-foreground: #1E2226;
  --muted: #EFECE5;
  --muted-foreground: #595651;
  --accent: #E6EEF5;
  --accent-foreground: #284460;
  --destructive: #B9281D;
  --destructive-foreground: #FFFDFA;
  --border: #E4DFD5;
  --input: #757068;
  --ring: #3B5F82;

  --reward: #F6E9CE;
  --reward-foreground: #6E4B11;
  --lost: #FCE9E1;
  --lost-foreground: #9B3B1A;
  --success: #E2F0E6;
  --success-foreground: #26613D;
  --warning: #F8ECD2;
  --warning-foreground: #7A5110;

  --surface-warm: #F3EFE6;
  --honey-accent: #D69E36;
}

@media (prefers-color-scheme: dark) {
:root {
  --background: #15171A;
  --foreground: #F3F0EA;
  --card: #1C1F24;
  --card-foreground: #F3F0EA;
  --popover: #1C1F24;
  --popover-foreground: #F3F0EA;
  --primary: #8FB4D9;
  --primary-foreground: #111E2B;
  --primary-hover: #ABC8E5;
  --secondary: #1C1F24;
  --secondary-foreground: #F3F0EA;
  --muted: #25282E;
  --muted-foreground: #A8A59E;
  --accent: #212E3B;
  --accent-foreground: #CFE0F0;
  --destructive: #F87171;
  --destructive-foreground: #15171A;
  --border: #2E3238;
  --input: #848078;
  --ring: #8FB4D9;

  --reward: #2C2415;
  --reward-foreground: #ECC87D;
  --lost: #301D16;
  --lost-foreground: #F0A688;
  --success: #16271D;
  --success-foreground: #8AD0A2;
  --warning: #2C2415;
  --warning-foreground: #E5C175;

  --surface-warm: #202328;
  --honey-accent: #E0B25A;
}
}

@theme inline {
  --font-sans: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-jetbrains), ui-monospace, monospace;
  --font-display: var(--font-fraunces), Georgia, "Times New Roman", serif;

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) + 4px);

  /* Section 4.3 Soft UI Evolution shadows. Dark mode drops shadows via dark:shadow-none. */
  --shadow-sm: 0 1px 2px rgb(30 34 38 / 0.05), 0 2px 6px -1px rgb(30 34 38 / 0.04);
  --shadow-md: 0 2px 4px rgb(30 34 38 / 0.05), 0 8px 20px -4px rgb(30 34 38 / 0.08);
  --shadow-card-hover: 0 4px 8px rgb(30 34 38 / 0.06), 0 12px 24px -6px rgb(30 34 38 / 0.10);
  --shadow-sticker: 0 2px 6px rgb(30 34 38 / 0.08), 0 10px 22px -6px rgb(30 34 38 / 0.14);

  /* Section 3.1 type scale: text-display, text-h1 … text-code */
  --text-display: 2.5rem;
  --text-display--line-height: 2.75rem;
  --text-display--letter-spacing: -0.02em;
  --text-display--font-weight: 700;
  --text-display-lg: 3.5rem;
  --text-display-lg--line-height: 3.75rem;
  --text-display-lg--letter-spacing: -0.02em;
  --text-display-lg--font-weight: 700;
  --text-h1: 1.875rem;
  --text-h1--line-height: 2.25rem;
  --text-h1--letter-spacing: -0.015em;
  --text-h1--font-weight: 700;
  --text-h2: 1.5rem;
  --text-h2--line-height: 1.875rem;
  --text-h2--letter-spacing: -0.01em;
  --text-h2--font-weight: 700;
  --text-h3: 1.25rem;
  --text-h3--line-height: 1.75rem;
  --text-h3--font-weight: 700;
  --text-h4: 1.0625rem;
  --text-h4--line-height: 1.5rem;
  --text-h4--font-weight: 500;
  --text-body-lg: 1.125rem;
  --text-body-lg--line-height: 1.75rem;
  --text-body: 1rem;
  --text-body--line-height: 1.5rem;
  --text-label: 0.9375rem;
  --text-label--line-height: 1.25rem;
  --text-label--font-weight: 500;
  --text-small: 0.875rem;
  --text-small--line-height: 1.25rem;
  --text-caption: 0.8125rem;
  --text-caption--line-height: 1.125rem;
  --text-caption--letter-spacing: 0.01em;
  --text-caption--font-weight: 500;
  --text-code: 1rem;
  --text-code--line-height: 1.5rem;
  --text-code--letter-spacing: 0.08em;
  --text-code--font-weight: 500;

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-hover: var(--primary-hover);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-reward: var(--reward);
  --color-reward-foreground: var(--reward-foreground);
  --color-lost: var(--lost);
  --color-lost-foreground: var(--lost-foreground);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-surface-warm: var(--surface-warm);
  --color-honey-accent: var(--honey-accent);
}

@layer base {
  * { @apply border-border; }
  body {
    @apply bg-background text-foreground font-sans antialiased;
    font-size: 16px;
    line-height: 1.5;
  }
  :focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
}
```

### 12.2 `app/layout.tsx` fonts

```tsx
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

// Variable font: no weight array, one file covers 400/500/700.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

// Not preloaded: the file downloads only on pages that render a tag code,
// so the finder page never pays for it.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-jetbrains",
});

// Variable display serif for editorial headings and empty states;
// not preloaded so the finder page stays on a single font download.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  display: "swap",
  preload: false,
  variable: "--font-fraunces",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

> With `preload: false`, the browser fetches JetBrains Mono only when text styled with `font-mono` is rendered. The finder route must not render tag codes in `font-mono`.
>
> Export a `viewport` object from the root layout with `viewportFit: "cover"` so `env(safe-area-inset-*)` works (section 6.1). Never set `maximumScale` or `userScalable: false`.

### 12.3 shadcn/ui components to install

```bash
npx shadcn@latest add button input textarea label card badge alert dialog drawer \
  sonner switch accordion skeleton dropdown-menu tabs progress
```

Extend `Button` with the `primary-hover` color and the `lg` (56px) size, and `Badge` with the `active`, `lost`, `returned`, `unclaimed` and `disabled` variants defined in section 6.5.
