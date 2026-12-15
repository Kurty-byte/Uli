# Product

<!-- impeccable:product-schema 1 -->

Distilled from `docs/PRD.md`, which stays the source for requirements.

## Platform

web

## Users

Primary: owners, above all students in the Philippines, starting around Central Mindanao University. They carry a bag, school ID, laptop, keys and tumbler daily, and want to be reachable when one goes missing without giving strangers their name or number.

Secondary: finders (classmates, guards, jeepney drivers, store staff) who pick up a tagged item. They never chose to use Uli and need a fast, trustworthy way to return it.

## Product Purpose

Uli reunites lost items with their owners through printable QR stickers. The finder scans with any phone camera and messages the owner. The launch succeeds if at least 20 tagged items come back within six months. Stickers only help if they are on the item before it is lost, so getting owners to act early is the main adoption risk.

## Positioning

Free stickers you print yourself, nothing to install for owner or finder, and two-way chat where neither side sees the other's contact details. "Uli" is Bisaya for going home or returning.

## Operating Context

Owners print an A4 sheet at home or at a print shop, cut, stick, and scan each sticker once to set it up. Finders are often on a low-end Android phone with mobile data.

## Capabilities and Constraints

- Up to 15 active items per account, free, with no paid tier.
- Sticker sizes: small 30 mm, medium 40 mm, large 55 mm. Each carries a short typed code as a fallback.
- An item has a name and optional photo, note and reward. Lost mode adds a "reported lost" banner.
- Owners get email on scans and messages. Owners can mark a conversation returned.
- Uli does not show where an item is. It is not a tracker.
- English only. Landing copy says "sticker".

## Brand Commitments

Name, logo, palette and type are set in `docs/DESIGN.md`. Voice is plain, calm and warm.

## Evidence on Hand

Real app screens in `public/guide/`, a demo video at `public/uli-demo.mp4`, and illustrations in `components/illustrations.tsx`. There are no testimonials, user counts, return counts or press. Do not invent them.

## Product Principles

1. The finder can act within seconds, with no account.
2. Private by default, explained in plain words.
3. The item comes home: show the return, not only the sticker.
4. Protect things before they are lost.

## Accessibility & Inclusion

WCAG 2.2 AA, 44 px touch targets, usable at 200% zoom, reduced motion respected.
