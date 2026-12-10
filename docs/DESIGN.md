# Uli Design System

> **Uli** (Bisaya for "go home" or "return") is a privacy-first QR lost-and-found web app. Owners print free QR tags; anyone who finds a tagged item scans it and messages the owner anonymously.
>
> Stack: Next.js (App Router) · Tailwind CSS v4 · shadcn/ui · Lucide icons
> Version: 1.2 · December 2026 (dusty blue palette)
>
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

The palette is built on a calm **dusty blue**: a muted, gray-tinted blue that feels steady and reassuring without shouting. It sits on cool **fog** neutrals, with a soft **honey** accent reserved for rewards. Red appears only for destructive actions and errors, never as a brand color.

Every text/background pair below was checked against WCAG 2.2 AA (4.5:1 for text, 3:1 for form field borders).

### 2.1 Brand scales

| Token | Dusty blue (primary) | Fog (neutral) | Honey (reward accent) |
| --- | --- | --- | --- |
| 50 | `#F3F6F9` | `#F6F7F9` | `#FBF7EF` |
| 100 | `#E5ECF3` | `#EEF0F3` | `#F3E9D8` |
| 200 | `#CCD9E6` | `#E2E6EA` | `#E9D6B4` |
| 300 | `#A9BFD4` | `#CBD1D8` | `#E9C98A` |
| 400 | `#7F9DBA` | `#9AA3AD` | `#D4AA5E` |
| 500 | `#5F80A1` | `#6B7580` | `#B88A3A` |
| 600 | `#4B6A8A` | `#525B66` | `#946C25` |
| 700 | `#3E5872` | `#3F4650` | `#6B4E16` |
| 800 | `#33475C` | `#2B3138` | `#523B10` |
| 900 | `#2A3A4A` | `#1E2329` | `#3A2A0B` |
| 950 | `#1A2430` | `#12161A` | `#2B2516` |

### 2.2 Semantic tokens

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#F6F7F9` | `#12171D` | Page background (soft fog / deep blue-black) |
| `surface` (`card`) | `#FFFFFF` | `#1A2129` | Cards, sheets, chat area |
| `foreground` | `#1E2329` | `#EEF0F3` | Primary text |
| `muted-foreground` | `#525B66` | `#A3ADB8` | Secondary text, captions |
| `muted` | `#EEF0F3` | `#222B35` | Subtle fills, skeletons |
| `primary` | `#4B6A8A` | `#9DB8D3` | Primary buttons, links, focus |
| `primary-foreground` | `#FFFFFF` | `#12202E` | Text on primary |
| `primary-hover` | `#3E5872` | `#B8CCE0` | Primary hover/pressed |
| `accent` (soft primary) | `#E5ECF3` | `#22303E` | Selected rows, soft highlights, owner chat bubble tint |
| `accent-foreground` | `#33475C` | `#CCD9E6` | Text on accent |
| `reward` | `#F3E9D8` bg / `#6B4E16` text | `#2B2516` bg / `#E9C98A` text | Reward notes only |
| `success` | `#E3EFE6` bg / `#2F6B45` text | `#16261C` bg / `#8CCBA0` text | Returned status, confirmations |
| `warning` | `#F5EBD3` bg / `#7A5312` text | `#2B2516` bg / `#E3C27A` text | Cautions, safety tips (dark bg equals `reward`: the icon and label tell them apart, and the two never share a view) |
| `lost` | `#F6E6DC` bg / `#8A3F1E` text | `#2E1E17` bg / `#E8A98A` text | "Reported lost" status |
| `destructive` | `#B42318` | `#F87171` | Delete, disable, error text, icons and borders |
| `destructive-foreground` | `#FFFFFF` | `#12171D` | Text on a destructive button |
| `border` | `#E2E6EA` | `#2A3440` | Dividers, card outlines (decorative) |
| `input` | `#6B7580` | `#7C8794` | Form field borders (meets 3:1) |
| `ring` | `#4B6A8A` | `#9DB8D3` | Focus ring |

**Checked contrast (selected):** white on primary `5.63:1` · primary text on background `5.26:1` · body text on background `14.76:1` · secondary text on white `6.89:1` · reward text on reward bg `6.40:1` · lost text on lost bg `6.15:1` · success text on success bg `5.36:1` · dark-mode primary button text `8.04:1` · dark-mode secondary text on surface `7.13:1` · input border on white `4.69:1` · error text on white `6.57:1` · dark error text on surface `5.87:1` · dark destructive button text `6.51:1` · dark input border on surface `4.45:1`.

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
| UI and content | **Plus Jakarta Sans** | 400, 500, 700 | Google Fonts, self-hosted via `next/font` |
| Tag codes | **JetBrains Mono** | 500 | Google Fonts, self-hosted via `next/font` |

Load the **Latin subset only** with `display: "swap"`. Plus Jakarta Sans is a variable font: load it **once as the variable file** (no `weight` array), which covers 400, 500 and 700 in one download. The finder page loads Plus Jakarta Sans only; JetBrains Mono is not preloaded (see 12.2).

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
| `xl` | 1280px | Max content width 1120px, centered |

The finder page and chat stay a **single centered column, max 480px wide**, at every breakpoint.

### 4.3 Radius and elevation

| Token | Value | Use |
| --- | --- | --- |
| `radius-sm` | 8px | Badges, small inputs |
| `radius` (base) | 12px | Buttons, inputs, cards |
| `radius-lg` | 16px | Sheets, dialogs, hero cards |
| `radius-full` | 9999px | Avatars, pills, chat bubbles' outer corners |
| `shadow-sm` | `0 1px 2px rgb(30 35 41 / 0.06)` | Cards on background |
| `shadow-md` | `0 4px 12px rgb(30 35 41 / 0.08)` | Dialogs, sticky bottom bars |

Style is **flat**: no gradients on UI elements, no glassmorphism, no heavy shadows. Dark mode drops shadows and relies on surface color and borders.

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

- Simple, flat illustrations of **tagged everyday items**: backpacks, school IDs, keys, umbrellas, laptops, tumblers.
- Two-tone using dusty blue 600 and dusty blue 100, with fog 900 outlines and an occasional honey 300 highlight.
- No stock photos of people, no realistic faces, no clip-art mascots.
- **The tag is the signature.** The on-screen sticker (`TagSticker`, the printed sticker of 7.6 drawn in the UI) is the one recurring visual anchor: the landing hero shows it full size inside a dashed cut line, and the finder page shows its QR-only `mark` beside the opening line. It is always black on white, in both themes, because that is what the real sticker looks like. Its QR pattern is decorative and does not scan.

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
- **Motion:** 150ms ease-out for color and opacity; 200ms for sheets and dialogs to enter, 150ms to exit. Respect `prefers-reduced-motion`.
- **Sticky bottom bars** (chat composer, mobile action bars): add `padding-bottom: env(safe-area-inset-bottom)` and set `scroll-padding-bottom` on the scroll container to the bar's height, so a focused field is never hidden behind the bar (WCAG 2.2, 2.4.11 Focus Not Obscured). The viewport meta includes `viewport-fit=cover`.

### 6.2 Button (`Button`)

| Variant | Light | Dark | Use |
| --- | --- | --- | --- |
| `primary` | bg `#4B6A8A`, text white; hover `#3E5872` | bg `#9DB8D3`, text `#12202E`; hover `#B8CCE0` | The one main action |
| `secondary` | bg white, 1px `input` border, text foreground; hover fog 100 | bg surface, border `input`; hover `muted` | Second action ("Share my location") |
| `ghost` | transparent, text foreground; hover fog 100 | hover `muted` | Tertiary actions, toolbars |
| `link` | text `#4B6A8A`, underline on hover | text `#9DB8D3` | Inline links |
| `destructive` | bg `#B42318`, text white | bg `#F87171`, text `#12171D`; hover `#FCA5A5` | Delete tag, disable tag |

Sizes: `sm` 36px height (desktop toolbars only), `md` **48px** (default), `lg` 56px (finder page main action, full width on mobile).

### 6.3 Inputs (`Input`, `Textarea`, `Label`)

- Height 48px, radius 12px, 1px `input` border, 16px text (prevents iOS zoom).
- Label above the field, `label` style; helper text below in `small` muted.
- Error: border `destructive`, an `AlertCircle` icon and message below. Never rely on red alone.
- Character counter on the finder message field (max 500).

### 6.4 Card (`Card`)

- Surface color, 1px `border`, radius 12px, `shadow-sm` in light mode.
- Padding 20px mobile, 24px desktop.

### 6.5 Status badge (`Badge`)

| Status | Light (bg / text) | Dark (bg / text) | Icon | Label |
| --- | --- | --- | --- | --- |
| Active | `#E5ECF3` / `#33475C` | `#22303E` / `#CCD9E6` (9.38:1) | `Tag` | Active |
| Lost | `#F6E6DC` / `#8A3F1E` | `#2E1E17` / `#E8A98A` (7.97:1) | `AlertCircle` | Lost |
| Returned | `#E3EFE6` / `#2F6B45` | `#16261C` / `#8CCBA0` (8.41:1) | `CircleCheck` | Returned |
| Unclaimed | `#EEF0F3` / `#525B66` | `#222B35` / `#A3ADB8` (6.30:1) | `ScanLine` | Unclaimed |
| Disabled | `#E2E6EA` / `#525B66` | `#2A3440` / `#A3ADB8` (5.55:1) | `CircleSlash` | Disabled |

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

Sections in order:
1. **Hero:** headline "Lost it? Let it find its way home.", subline "Free QR tags that let honest finders message you, without sharing your number.", buttons `Get free tags` (primary) and `How it works` (ghost), and an illustration of tagged items.
2. **Print → Stick → Claim:** three steps with icons.
3. **Privacy:** what finders see vs. what stays private, as a two-column comparison.
4. **For finders:** "Found something with an Uli tag?" with a short explanation.
5. **Pricing:** Free, Plus and Teams cards; the Free card is visually equal, not de-emphasized.
6. **FAQ:** accordion (`Accordion`).
7. **Footer:** privacy notice, terms, contact.

Subtle entrance animations are allowed here only (fade/slide 8px, 200ms), disabled under reduced motion.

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

- Sizes: **S 30 mm**, **M 40 mm** (default), **L 50 mm** square stickers on A4 with dashed cut lines.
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

  --background: #F6F7F9;
  --foreground: #1E2329;
  --card: #FFFFFF;
  --card-foreground: #1E2329;
  --popover: #FFFFFF;
  --popover-foreground: #1E2329;
  --primary: #4B6A8A;
  --primary-foreground: #FFFFFF;
  --primary-hover: #3E5872;
  --secondary: #FFFFFF;
  --secondary-foreground: #1E2329;
  --muted: #EEF0F3;
  --muted-foreground: #525B66;
  --accent: #E5ECF3;
  --accent-foreground: #33475C;
  --destructive: #B42318;
  --destructive-foreground: #FFFFFF;
  --border: #E2E6EA;
  --input: #6B7580;
  --ring: #4B6A8A;

  --reward: #F3E9D8;
  --reward-foreground: #6B4E16;
  --lost: #F6E6DC;
  --lost-foreground: #8A3F1E;
  --success: #E3EFE6;
  --success-foreground: #2F6B45;
  --warning: #F5EBD3;
  --warning-foreground: #7A5312;
}

@media (prefers-color-scheme: dark) {
:root {
  --background: #12171D;
  --foreground: #EEF0F3;
  --card: #1A2129;
  --card-foreground: #EEF0F3;
  --popover: #1A2129;
  --popover-foreground: #EEF0F3;
  --primary: #9DB8D3;
  --primary-foreground: #12202E;
  --primary-hover: #B8CCE0;
  --secondary: #1A2129;
  --secondary-foreground: #EEF0F3;
  --muted: #222B35;
  --muted-foreground: #A3ADB8;
  --accent: #22303E;
  --accent-foreground: #CCD9E6;
  --destructive: #F87171;
  --destructive-foreground: #12171D;
  --border: #2A3440;
  --input: #7C8794;
  --ring: #9DB8D3;

  --reward: #2B2516;
  --reward-foreground: #E9C98A;
  --lost: #2E1E17;
  --lost-foreground: #E8A98A;
  --success: #16261C;
  --success-foreground: #8CCBA0;
  --warning: #2B2516;
  --warning-foreground: #E3C27A;
}
}

@theme inline {
  --font-sans: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-jetbrains), ui-monospace, monospace;

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) + 4px);

  /* Section 4.3. Dark mode drops shadows via dark:shadow-none. */
  --shadow-sm: 0 1px 2px rgb(30 35 41 / 0.06);
  --shadow-md: 0 4px 12px rgb(30 35 41 / 0.08);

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
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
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
