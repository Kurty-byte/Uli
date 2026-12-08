# PRD: Uli — QR Lost-and-Found Tags

Dec 8, 2026 · Kurt Vincent Velasco

## Overview

Name: **Uli** (Bisaya for "go home" or "return"), a privacy-first web app that reunites lost items with their owners through printable QR tags. A finder scans the tag with any phone camera, no app or account needed, and messages the owner through the app without either side seeing the other's phone number or email.

**Problem.** Lost items rarely find their way back because the finder cannot reach the owner. At Central Mindanao University (CMU), for example, there is no central lost-and-found: finders leave items at the nearest guard post or office, and found IDs and umbrellas are displayed at the entrance. The owner has to guess where to look, and Facebook posts or group chats expose both people's identities.

**Vision.** Every item that matters carries an Uli tag, so any honest finder, anywhere, can reach its owner in one scan. No central office, drop-off desk or app install is needed.

**Scope.** An open, tag-only SaaS. Anyone, anywhere can sign up and tag their items; there are no organizations, campuses or drop-off desks in the product, and untagged items are out of scope. Mobile-first web app and PWA, promoted first around CMU to build an early user base, then everywhere.

## Goals, non-goals and success metrics

The launch succeeds if at least 20 tagged items are returned through Uli within its first six months.

**Goals**

- Let any finder contact an item's owner in under 30 seconds from scanning, with no app install or sign-up.
- Never expose the owner's or finder's phone number, email or name unless they choose to share it.
- Let anyone, anywhere sign up, print tags and be covered in minutes, with no organization or approval needed.
- Run on free hosting tiers until subscriptions cover paid plans.

**Non-goals (v1)**

- Untagged items: no public found-item board, map or drop-off network.
- Organizations, campuses or council accounts as the core of the product.
- Live GPS tracking of items. That is what Bluetooth trackers (AirTag, Tile) do.
- Native iOS or Android apps, and payments for finder rewards.

**Success metrics**

| Metric | Definition | Target (first 6 months) |
| --- | --- | --- |
| Tags activated | Tags claimed and linked to an item | 300 |
| Scan-to-message rate | Finder scans that end in a sent message | 60% or more |
| Time to first contact | Scan to owner's first reply, median | Under 2 hours |
| Items returned | Conversations marked "returned" | 20 or more |
| Spam rate | Messages reported as spam by owners | Under 2% |
| Finder page load | Largest Contentful Paint on a mid-range Android phone over 4G | Under 2.5 s |

## Target users

Two roles use Uli. The finder matters most, because the finder never chose to use it.

| Role | Who | What they need | Main worry |
| --- | --- | --- | --- |
| Owner | Anyone with items worth getting back: students, employees, commuters, travelers, parents tagging a child's things, small businesses tagging equipment | To be reachable when an item is found, and to know when a tag is scanned | Strangers learning their name, number or address |
| Finder | Anyone who picks up a tagged item: classmates, guards, jeepney drivers, store staff | A fast, trustworthy way to return the item without hassle | Scam QR codes, sharing their own number, getting blamed for a missing item |

**Example personas**

- **Owner — Mika, 2nd-year IT student at CMU.** Carries a laptop bag and school ID daily. Lost an umbrella and a tumbler last semester and only found out through the class group chat.
- **Finder — Kuya Ben, guard at the CMU main gate.** Receives found items every week. With an Uli tag on an item, he can message the owner instead of piling it at the entrance.

## Related studies

Research supports three design bets: most finders want to return items, people lose things often, and QR scanning is already a habit in the Philippines. Most published campus systems are post-and-search boards; few let a finder reach the owner directly from the item.

**Finder behavior and honesty**

| Study | Finding | Implication for Uli |
| --- | --- | --- |
| [Cohn et al., "Civic honesty around the globe," *Science* (2019)](https://pubmed.ncbi.nlm.nih.gov/31221770) | Over 17,000 "lost" wallets were turned in across 355 cities in 40 countries. In almost every country, wallets with more money were returned more often. Wallets holding a key, which only matters to the owner, were also returned more often ([Greater Good summary](https://greatergood.berkeley.edu/article/item/why_people_may_be_more_honest_than_you_think)). | Finders act out of concern for the owner. The finder page should show why the item matters ("My school ID is inside") and make returning effortless. |
| [Calilung and Estrada, IJFMR (2026)](https://www.ijfmr.com/research-paper.php?id=86440) | Log analysis of 85 lost-and-found records at a private Philippine university, treating surrendered items as a sign of campus civic behavior. | Filipino campuses already have finders who turn items in; the gap is connecting them to owners. |
| [PingTag blog: privacy and returns](https://medium.com/pingtag/does-privacy-increase-the-chances-of-returning-lost-and-found-items-with-qr-code-labels-7f2b59f001e4) (industry, not peer-reviewed) | Plain "contact me" QR codes expose the owner's details on scan and the finder's details when they reply. The company found finder privacy affected whether finders made contact. | Masked, two-way messaging is a core requirement, not a nice-to-have. |

**How often items are lost**

| Source | Finding | Implication for Uli |
| --- | --- | --- |
| [Shane Co. survey, via Tile/Life360 (2024)](https://www.life360.com/en-mx/blog/most-commonly-lost-items) | Americans lose about five items a month and spend nearly 17 hours a year searching. Phones and keys top the list. | Tags should fit keys, IDs, chargers and wallets, not just bags. |
| [My Nametags UK survey (2,000 adults)](https://www.mynametags.com/blog/?p=130) | Adults lose about four items a month; children lose around 1,000 items over their school years. | Schools and parents are a strong early market. |
| [Pixie "Lost & Found" survey](https://prnewswire.com/news-releases/lost-and-found-the-average-american-spends-25-days-each-year-looking-for-lost-items-collectively-costing-us-households-27-billion-annually-in-replacement-costs-300449305.html) | U.S. households spend $2.7 billion a year replacing misplaced items. | Recovery has real monetary value; a reward note is a reasonable feature. |

**Campus lost-and-found systems (prior work)**

| Study | Approach | How Uli differs |
| --- | --- | --- |
| [AUFound, Angeles University Foundation (IEOM 2022)](https://ieomsociety.org/proceedings/2022istanbul/383.pdf) | Mobile app plus web management system for reporting and retrieving lost items; survey found it would improve the manual process. | AUFound relies on posts and searches. Uli attaches the owner link to the item itself. |
| [Francisco, Dulejan and Albina, Arellano University (IJRSI 2026)](https://rsisinternational.org/journals/ijrsi/uploads/vol13-iss13-pg562-577-202611_pdf.pdf) | App to report, post, search and claim items; usability evaluated with 50 respondents. | Same school setting; Uli adds pre-registered tags and anonymous chat. |
| [Web-based loser–finder matching, USTP MJST](https://mjst.ustp.edu.ph/index.php/mjst/article/download/785/185) | Web system matching losers and finders among verified university members; notes RFID's short range as a limit of hardware systems. | Supports a web-only approach that needs nothing but internet access. |
| [CampusRetrieve, UNIMAS (2025)](https://scholarhub.unimas.my/handle/123456789/558) | QR-based campus system for registering, tracking and recovering lost items. | Closest prior work. Uli adds privacy-first finder chat and a public, no-login finder page. |
| [Poswal et al., IJRSI](https://rsisinternational.org/journals/ijrsi/download_pdf.php?id=21158) | Campus system combining QR tagging with AI matching of lost and found reports. | AI photo matching is a possible later feature for untagged items. |

**QR familiarity in the Philippines**

| Source | Finding | Implication for Uli |
| --- | --- | --- |
| [PayMongo mid-2026 data](https://www.paymongo.com/blog/midyear-data-drop-2026) | QR Ph reached a 55% share of payments among businesses on PayMongo, up 510% year over year. | Filipinos already scan QR codes daily, so finders need no instruction. |
| [BSP on QR Ph adoption (Inquirer, 2021)](https://business.inquirer.net/?p=323669) | The national QR Ph standard drove rapid adoption of QR payments. | Same as above; it also means finders may fear QR scams, so the finder page must look trustworthy. |

**Legal context.** The [Data Privacy Act of 2012 (RA 10173)](https://privacy.gov.ph/data-privacy-act/) governs how the app collects and stores owners' and finders' personal data, including location.

## Existing apps

QR lost-and-found tags are a proven idea abroad, but no listed product is built for the Philippines or offers a web-only owner experience. Most require the owner to install a native app, and most sell their own physical tags.

| App | Market | What it does | Gap Uli fills |
| --- | --- | --- | --- |
| [if found](https://apps.apple.com/us/app/if-found/id6749939375) | UK | Weatherproof QR tags; finder can notify or call the owner through an anonymous phone system; reward offers. | Paid tags, UK focus. |
| [QR Mine](https://apps.apple.com/gr/app/qr-mine/id1579315203) | Germany/EU | Free app; print your own codes or buy a sticker sheet; finder only needs a browser. | Closest model. Not built for the Philippines. |
| [2SQR Tags](https://apps.apple.com/us/app/2sqr/id1497446534) | US | Branded tag with a "scan to contact owner" QR; anonymous real-time chat. | Owner needs the iOS app. |
| [thnx tags](https://apps.apple.com/gh/app/thnx-tags/id1411943433) | Netherlands | Tags with both QR and NFC; personal message for finders; push and email alerts on every scan; travel schedule. | Physical tags only, travel focus. |
| [D-TAG](https://apps.apple.com/app/6741393298) | — | Pre-attached QR tags for school uniforms, bags and bottles; photo-match search; privacy-first contact. | Closest school product. iPhone only. |
| [ReFoundMe](https://apps.apple.com/mx/app/refoundme-lost-found/id6753746580) | Europe | QR codes plus drop-off "Hubs" with a pick-up code; anonymous location sharing. | Relies on drop-off hubs, which Uli leaves out; not in the Philippines. |
| [mytags.io](https://apps.apple.com/us/app/mytags-io/id6446153117) | — | QR codes for vehicles, luggage and pets; alerts in-app and via WhatsApp; owner and finder details hidden. | Native app; WhatsApp is less common than Messenger and SMS in the Philippines. |
| [resQR](https://apps.apple.com/az/app/resqr/id1572432752) | — | QR tags with a reward or "good karma" option; finder never gets owner details. | Native app, paid tags. |
| [TinaReturner](https://apps.apple.com/gb/app/tinareturner/id1568744218) | — | QR stickers; finder chats with the owner without an app; owner needs the app. | Native app for owners. |
| [Find The Owner](https://www.producthunt.com/products/find-the-owner) | — | Finder sends a secure message, name and optional photo after scanning. | No family or business features. |

**Adjacent products.** Bluetooth trackers (Apple AirTag, Tile, Samsung SmartTag) locate items on a map but cost hundreds of pesos per item and need a compatible phone. Facebook groups and school pages are the current default in the Philippines, but they expose everyone's identity and are hard to search.

**Uli's differentiation**

1. **Web-only for both sides.** Owners use a PWA; finders use any browser. Nothing to install.
2. **Free printable tags.** Owners download a PDF of their tags and print it themselves, anywhere, as many times as they need.
3. **Open to anyone, anywhere.** No school, office or store has to join first; every owner signs up on their own.
4. **Local fit.** Built in the Philippines, launched at Central Mindanao University, and designed around the Data Privacy Act.

## User flows and functional requirements

Every scan lands on one URL, and the tag's state decides what the scanner sees: a claim screen for a new tag, a finder page for an active tag, with a "reported lost" banner when its item is in lost mode.

```mermaid
flowchart LR
    A[Someone scans the QR] --> B{Tag state?}
    B -- unclaimed --> C[Owner claims the tag]
    B -- active --> D[Finder page opens]
    D --> E[Finder sends a message<br/>plus optional photo or location]
    E --> F[Owner gets an alert]
    F --> G[Anonymous chat]
    G --> H[Item marked returned]
```

A new tag sends the scanner to the claim screen; an active tag sends them to the finder page, which leads to an alert, anonymous chat and a return.

**Core flows**

1. **Claim a tag.** Owner downloads and prints their tag PDF, scans a sticker, signs in, names the item, adds an optional photo, reward note and personal message.
2. **Find an item.** Finder scans, sees the finder page, sends a message, and optionally shares location or a photo.
3. **Reunite.** Owner gets notified, chats anonymously with the finder, arranges pickup in a public place, then marks the item returned.
4. **Lost mode.** Owner flags an item as lost (on every tag linked to it); the finder page shows a "reported lost" banner and the reward.
5. **Reprint or move a tag.** Owner re-downloads the PDF to replace a worn sticker, or reassigns a tag to a new item.
6. **Upgrade.** Owner moves to Uli Plus or Teams for more tags and features (see Business model).

**Functional requirements**

Priority: P0 = MVP, P1 = full release, P2 = paid plans and later.

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Generate tags with random, unguessable codes (at least 8 characters, base62) | P0 |
| FR-02 | Generate a printable A4 PDF of the owner's tags, with cut lines and a short text code under each QR; owners print it themselves and can re-download it at any time | P0 |
| FR-03 | Claim flow: scan an unclaimed tag, sign in (email magic link or Google), attach item details | P0 |
| FR-04 | Public finder page, no login: item name, photo (optional), owner's message, reward note | P0 |
| FR-05 | Finder can send a message with an optional photo | P0 |
| FR-06 | Finder can share their location only after tapping an explicit button | P0 |
| FR-07 | Email notification to the owner for each finder message | P0 |
| FR-08 | Owner dashboard: list tags, edit items, disable or reassign a tag | P0 |
| FR-09 | Anonymous real-time chat between owner and finder; finder identified by a token, not an account | P1 |
| FR-10 | Scan alert to the owner on every scan, even when no message is sent | P1 |
| FR-11 | Lost mode with banner and reward note on the finder page | P1 |
| FR-12 | Web push notifications (installable PWA) | P1 |
| FR-13 | Owner can mark a conversation "returned" and leave a thank-you note for the finder | P1 |
| FR-14 | Report spam; block a finder token | P1 |
| FR-15 | Subscriptions: Free, Plus and Teams plans with tag limits, billed through a Philippine payment gateway (GCash, Maya, cards) | P2 |
| FR-16 | Custom tag designs on the PDF: colors, label text, sticker sizes (Plus) | P2 |
| FR-17 | Scan history with time and approximate city per scan (Plus) | P2 |
| FR-18 | Family sharing: a family team lets one account manage tags for family members, with alerts going to the right person (Plus) | P2 |
| FR-19 | Teams: a business manages many tagged assets with unlimited members and roles, priced by active tags | P2 |
| FR-20 | Teams: bulk tag generation and CSV export of tags and items | P2 |
| FR-21 | Teams: public business profile on the finder page (name, logo, address, hours); staff identities hidden | P2 |
| FR-22 | Teams: branded tags with the business logo and colors | P2 |
| FR-23 | Teams: "assigned to" field per tag, routing alerts to the staff member or customer holding the item | P2 |
| FR-24 | Teams: shared notifications to several members | P2 |
| FR-25 | Teams: default reward note and return instructions for all tags | P2 |

Out of scope: untagged items (no found-item board, map or drop-off network), organizations as the core of the product, finder page translations (the app is English only), SMS alerts, and selling printed tags.

## Non-functional requirements

Privacy is the product: a leak of an owner's identity or a finder's location would undo the reason to use it.

| Area | Requirement |
| --- | --- |
| Privacy | Finder page never shows the owner's name, contact details, school, section or address. Owner and finder see each other's details only if one chooses to share them in chat. |
| Privacy | Location is collected only on explicit tap, stored as given, and deleted with the conversation. |
| Privacy | Data retention: closed conversations and photos are deleted after 90 days; scan logs keep only coarse location (city level). |
| Compliance | Privacy notice and consent on sign-up and on the finder page, following the Data Privacy Act (RA 10173). Owners can export and delete their data. |
| Security | Tag codes are random and non-sequential; rate limit tag lookups per IP to prevent enumeration. |
| Security | Finder tokens are random, stored as HTTP-only cookies and in the conversation link; they expire with the conversation. |
| Abuse | Cloudflare Turnstile on the finder message form; rate limits per tag and per IP; owner can report and block. |
| Abuse | Finder page shows the app's domain and a short "what is this?" note so finders can tell it from a scam QR. |
| Accessibility | WCAG 2.2 AA: 4.5:1 contrast, 44 px touch targets, screen-reader labels, works at 200% zoom. |
| Localization | English only for v1, in short, plain sentences a first-time finder can follow. |
| Performance | Finder page under 100 KB of JavaScript; LCP under 2.5 s on a mid-range Android phone over 4G. |
| Reliability | Notifications retried through a job queue; 99.5% monthly uptime target on free or low-cost hosting. |
| Durability | Short text code printed under each QR so a scratched sticker still works by typing the URL. |

**Scale.** Uli is open to anyone from day one, so it must grow from a few hundred tags to hundreds of thousands without a rewrite.

- **Owners are global.** A tag belongs to a person or a team, not a place, so it works anywhere: on campus, in a mall, on a jeepney.
- **Fast tag lookups.** Resolving a scan is one indexed query on the tag code; the finder page is cached at the edge.
- **Stateless app.** Serverless functions on Vercel scale with traffic; Postgres holds all state.
- **Abuse at scale.** Rate limits, Turnstile and report-and-block keep an open sign-up from being flooded with spam accounts.
- **Growth path.** Stay on free tiers for launch; move to paid Vercel and Supabase plans, read replicas and a CDN for photos as subscriptions grow. Target: 100,000 tags without architecture changes.

## Technical design

A single Next.js app on Vercel with Supabase for auth, Postgres, real-time chat and file storage keeps the MVP on free tiers. Uli launches on a free Vercel subdomain (`*.vercel.app`); a custom domain can come later. Printed QR codes encode this address, so the Vercel project must stay live and redirect to any future domain. A Fastify API is the alternative if the backend needs to grow separately. Subscriptions are billed through a Philippine payment gateway such as PayMongo (GCash, Maya, cards).

**Components**

| Component | Choice | Role |
| --- | --- | --- |
| Web app and PWA | Next.js (App Router), TypeScript, Tailwind, shadcn/ui | Owner dashboard, finder page, Teams dashboard |
| Auth | Supabase Auth (email magic link, Google) | Owner and team accounts; finders stay anonymous |
| Database | Supabase Postgres with row-level security | Tags, items, conversations, subscriptions, teams |
| Real-time chat | Supabase Realtime | Owner–finder messages |
| File storage | Supabase Storage | Item and finder photos, resized and stripped of EXIF location data |
| Jobs | Inngest or a Supabase cron + queue | Notification retries, data-retention cleanup |
| Notifications | Resend (email), Web Push (VAPID) | Owner alerts |
| Abuse protection | Cloudflare Turnstile, rate limiting (Upstash Redis) | Finder form and tag lookups |
| Tag sheets | `qrcode` + `pdf-lib` | Printable A4 PDF |
| Analytics | Plausible or Umami | Privacy-friendly usage numbers |

**Data model**

The source of truth is `supabase/migrations/`; `pnpm test:db` checks its constraints and row-level security. Core tables (P0–P1) and teams and billing (P2) are separate migrations, so Teams can be dropped without touching the core.

```
profiles           (id → auth.users, display_name)            -- email stays in Supabase Auth
items              (id, owner_id | team_id, name, photo_path, owner_message,
                    reward_note, lost_at NULL)                -- lost mode lives on the item
tags               (id, code UNIQUE base62, owner_id | team_id, status: unclaimed | active | disabled,
                    item_id, design, assigned_to, assigned_label, claimed_at)
scans              (id, tag_id, scanned_at, city, country_code, user_agent_hash)
conversations      (id, tag_id, item_id, finder_token_hash UNIQUE, status: open | returned | closed,
                    last_message_at, owner_read_at, closed_at, thank_you_note,
                    reported_spam_at, blocked_at)
messages           (id, conversation_id, sender: owner | finder, sender_user_id,
                    body, photo_path, lat, lng, location_accuracy_m)
push_subscriptions (id, user_id, endpoint UNIQUE, p256dh, auth)
teams              (id, kind: family | business, name, logo_path, public_address, hours,
                    return_instructions, default_reward_note, brand, created_by)
team_members       (team_id, user_id, role: admin | member)
team_invites       (id, team_id, email, role, token_hash, expires_at, accepted_at)
subscriptions      (id, user_id | team_id, plan: plus | teams, status: active | past_due | canceled,
                    tag_limit, current_period_end, provider, provider_ref)  -- no row = Free
```

Finders never query the database directly. Finder pages and finder messages go through server routes that use the service role and check the finder token; owners read their own rows through row-level security.

**API outline**

| Method | Path | Who | Purpose |
| --- | --- | --- | --- |
| GET | `/t/:code` | Anyone | Resolve tag; show claim screen or finder page |
| POST | `/api/tags/:code/claim` | Owner | Claim an unclaimed tag and create or link its item |
| PATCH | `/api/items/:id` | Owner | Edit item details, turn lost mode on or off |
| PATCH | `/api/tags/:id` | Owner | Disable a tag or move it to another item |
| POST | `/api/tag-sheets` | Owner | Generate the owner's printable tag PDF |
| POST | `/api/tags/:code/conversations` | Finder | Start a conversation; returns a finder token |
| POST | `/api/conversations/:id/messages` | Owner or finder | Send a message, photo or location |
| POST | `/api/conversations/:id/return` | Owner | Mark the item returned |
| POST | `/api/push-subscriptions` | Owner | Register a device for web push |
| GET | `/api/tags/:id/scans` | Owner (Plus) | Scan history |
| POST | `/api/billing/checkout` | Owner | Start a Plus or Teams subscription |
| POST | `/api/billing/webhook` | Payment gateway | Update subscription status |
| POST | `/api/teams` | Owner | Create a family or business team |
| POST | `/api/teams/:id/invites` | Team admin | Invite a member by email |
| POST | `/api/teams/:id/tags/bulk` | Team admin | Generate many tags at once |

## Business model

Uli is a freemium SaaS: getting an item back is always free, and owners pay for convenience and scale. Prices below are placeholders to test with early users.

| Plan | Price (placeholder) | For | Includes |
| --- | --- | --- | --- |
| Free | ₱0 | Individuals | Up to 10 active tags, PDF download, finder page, anonymous chat, scan alerts, lost mode |
| Plus | ₱49/month or ₱399/year | Individuals and families | Unlimited tags, custom tag designs, scan history, family sharing, longer photo and chat history |
| Teams | From ₱499/month (by active tags; see Teams plan) | Companies with mobile staff, field-service businesses, school departments, hotels and resorts | Shared dashboard for tagged assets, members and roles, bulk tag generation, CSV export |

**Rules**

- Never charge the finder, and never put the scan-to-message flow behind a paywall.
- No ads on the finder page and no selling of user data.
- Hosting stays on free tiers until subscriptions cover paid plans.

## Teams plan

Teams is for organizations that hand items to people who carry them around: company-issued devices, field tools, school equipment, hotel keys. It is a later phase, built only if validation interviews show demand; individuals and families remain Uli's core market.

**Fit test.** Uli only helps when the person holding the item wants to give it back. A segment fits only if all three are true:

1. **The loss is accidental:** the item is left behind or dropped, not kept on purpose.
2. **The finder is a stranger** with no other way to reach the owner.
3. **The item matters more to the owner than to the finder.** In the Cohn et al. wallet study, wallets holding a key (valuable only to the owner) were returned more often than wallets without one.

Rental shops fail test 1: most of their losses are renters keeping items in bad faith, which deposits, IDs and contracts solve better than a QR tag. Refilling stations and LPG dealers fail all three: their problem is non-return, not loss.

**Target segments**

| Segment | Examples of tagged items | Accidental loss | Stranger finds it | Matters more to owner | Verdict |
| --- | --- | --- | --- | --- | --- |
| Companies with mobile staff | Laptops, phones, ID badges, car keys | Yes: left in taxis, jeepneys, cafés | Yes | Yes: device cost plus data and access risk | Strong |
| Field-service and installation companies | Tools, meters, tablets, ladders (ISP, aircon, solar) | Yes: left at client sites | Yes: usually the client | Yes: specialized tools | Strong |
| School departments and labs | Laptops, projectors, lab tools, sports equipment | Yes: left in rooms | Yes: other students, guards | Yes: department is accountable | Good |
| Hotels, resorts, tour operators | Room keys and cards, kayaks, life vests, snorkel gear | Yes | Yes: other guests, staff | Yes | Good |
| Courier and delivery businesses | Key bags, pouches, devices | Yes: fall off motorcycles | Yes | Yes | Good |
| Rental shops | Cameras, bikes, gadgets | Often no: non-return in bad faith | Sometimes | Mixed | Not targeted |
| Refilling stations, LPG dealers | Water gallons, gas cylinders | No: non-return, not loss | No | No | Dropped |

**Why Teams can matter.** One lost company laptop costs the device plus possible exposure of company or client data, while an Uli tag costs almost nothing to print. IT asset tags tell a company what it owns, but they give a stranger in a taxi no way to return a laptop; Uli's finder page does. Every tagged company item also shows the product to new individual users. Impact is measurable for the customer: items returned × replacement value.

**Limits.** There is no evidence yet that Philippine businesses will pay for this, and a tag does not stop theft; Uli does not claim either.

**Ideal first customer:** passes the fit test, hands out dozens or more items that are expensive relative to a printed tag, and has a decision-maker who can say yes without a procurement process (a local company's IT or admin head, a field-service owner, a department head, a resort manager).

**Business-specific features**

- **Public business profile.** Unlike an individual owner, a business can show its name, logo, address and hours on the finder page ("Return to [Shop]"). Staff identities stay hidden.
- **Branded tags.** Logo and colors on the PDF, so tags look official and finders trust them.
- **Assigned to.** Each tag records which staff member or customer currently has the item, so the right person is alerted.
- **Shared notifications.** Alerts go to several team members.
- **Team defaults.** One reward note and one set of return instructions for every tag.
- **Not inventory software.** No check-in/check-out workflows or stock counts; that is a different, crowded market.

**Pricing by tag count**

Businesses think in items, not logins, so Teams is priced by active tags with unlimited members. Prices are placeholders to test.

| Tier | Active tags | Price (placeholder) |
| --- | --- | --- |
| Teams 100 | Up to 100 | ₱499/month |
| Teams 500 | Up to 500 | ₱1,499/month |
| Teams Custom | 500+ | Quoted |

**Validation before building Teams**

Interview 5 to 10 decision-makers near CMU: IT or admin heads at local companies, field-service owners, department heads and resort managers. If interviews show no demand, drop Teams and put the effort into Plus for families. Ask:

1. How many items did you lose or not get back last year, and what were they worth?
2. How do you handle lost or unreturned items now?
3. Would you put a QR tag on your items if finders could contact you safely?
4. What would you pay per month for that?

## Release plan

About 10 weeks of part-time work takes Uli from MVP to a public launch, promoted first around CMU. Each phase ends with something deployed.

1. **Weeks 1–2 — MVP core.** Tag generation, PDF download, claim flow, finder page, email alerts (FR-01 to FR-08). Gate: a stranger can return a test item to you.
2. **Weeks 3–4 — Chat and alerts.** Anonymous real-time chat, scan alerts, lost mode, mark returned (FR-09 to FR-11, FR-13). Gate: full owner–finder loop works on two phones.
3. **Week 5 — Hardening.** Turnstile, rate limits, spam reporting, privacy notice, data deletion, accessibility pass (FR-14, non-functional requirements). Gate: no Lighthouse accessibility or performance score under 90 on the finder page.
4. **Week 6 — Friends-and-classmates beta.** PWA and push notifications (FR-12). Gate: 30 tags claimed, feedback collected.
5. **Weeks 7–8 — Uli Plus.** Billing, plan limits, custom designs, scan history (FR-15 to FR-17). Gate: first paying user.
6. **Weeks 9–10 — Public launch around CMU.** Promote through student pages, group chats and organizations. Target: 300 activated tags.
7. **After launch — Grow beyond CMU.** Family sharing and Teams (FR-18 to FR-25), Teams only if validation interviews show demand; reach other schools, commuters, travelers and small businesses.

**Launch checklist**

- [ ] Deploy on Vercel's free tier and test on low-end Android phones
- [ ] Publish the privacy notice and terms of use
- [ ] Make a short how-to poster and video: print, stick, claim
- [ ] Recruit 30 beta users from classmates and friends
- [ ] Promote around CMU through student pages and organizations (target: 300 activated tags)
- [ ] Review metrics monthly

## Risks and open questions

The biggest risk is adoption: tags only help after an item is lost, so owners must tag items before they need to.

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Owners don't tag items in advance | Few scans, no returns to show | Generous free plan; claiming takes under a minute; launch campaigns around CMU before scaling out |
| Few users pay | No revenue to cover hosting | Keep costs near zero on free tiers; Teams plan targets businesses that already budget for asset tags |
| Finders distrust QR codes as scams | Scans don't turn into messages | Clear branding, a "what is this?" note, no login or downloads |
| Spam accounts or prank messages | Owners ignore alerts | Turnstile, rate limits, report and block |
| Stalking: someone tags an item and hands it to a target to learn their location | Safety harm | Location is shared only by the finder's tap; scan alerts show city at most; warn users in the privacy notice |
| Unsafe meet-ups between owner and finder | Safety harm | Safety tips in chat: meet in public places, bring a friend |
| Paper stickers wear out | Tags stop scanning | Short text code under each QR; owners can reprint from the PDF at any time |
| Copycat apps | Lost differentiation | Focus on Philippine users, privacy and a free, no-install experience |

**Open questions**

- [ ] Final prices for Plus and Teams, tested with early users
- [ ] Free plan limit: 10 tags, or unlimited tags with Plus features only?
- [ ] Which payment gateway handles recurring GCash and Maya billing best?
- [ ] Do validation interviews show enough demand to build Teams?

## Sources

All sources are linked in the Related studies and Existing apps tables above. Searches were run on December 8, 2026.