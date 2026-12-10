import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import {
  BackpackTagIllustration,
  EmptyTagsIllustration,
  KeysTagIllustration,
  TumblerTagIllustration,
} from "@/components/illustrations";
import {
  ClosingCtaFallback,
  ClosingCtaSlot,
  FooterAuthFallback,
  FooterAuthSlot,
  HeaderAuthFallback,
  HeaderAuthSlot,
  HeroPrimaryCtaFallback,
  HeroPrimaryCtaSlot,
} from "@/components/landing/auth-slots";
import { FinderLookupCard } from "@/components/landing/finder-lookup-card";
import { HeroPreview } from "@/components/landing/hero-preview";
import { TagSticker } from "@/components/tag-sticker";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
const siteUrl = rawSiteUrl && URL.canParse(rawSiteUrl) ? rawSiteUrl : undefined;

const LANDING_DESCRIPTION =
  "Create printable QR lost-and-found tags for bags, keys, laptops, and IDs. Print at home so finders can message you anonymously—no app or phone number shared.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const STEPS = [
  {
    num: "01",
    Illustration: EmptyTagsIllustration,
    title: "Print your QR sheet",
    text: "Generate an A4 PDF in three sticker sizes and print it on any black-and-white printer.",
  },
  {
    num: "02",
    Illustration: BackpackTagIllustration,
    title: "Stick it on your gear",
    text: "Tape a tag onto your backpack, school ID, laptop, keys, or tumbler. Clear tape adds rain protection.",
  },
  {
    num: "03",
    Illustration: KeysTagIllustration,
    title: "Claim once, stay reachable",
    text: "Scan your sticker to name the item and add an optional note or reward. Get alerted the moment someone scans it.",
  },
];

const VISIBLE_FIELDS = [
  { label: "Item", value: "Black Jansport backpack & photo" },
  { label: "Owner note", value: "“My school ID and notes are inside.”" },
  { label: "Reward", value: "₱300 offered (optional)", isReward: true },
];

const PRIVATE_FIELDS = [
  { label: "Your name", widthClass: "w-28" },
  { label: "Phone & email", widthClass: "w-36" },
  { label: "School or address", widthClass: "w-32" },
  { label: "Photo GPS / EXIF", widthClass: "w-24" },
];

const FAQ = [
  {
    q: "Does the finder need an app or account to scan a QR tag?",
    a: "No. Any phone camera opens the tag page in the browser, or the finder can upload a photo of the QR sticker right here on this page. Finders never need an app or account.",
  },
  {
    q: "Can a finder see my phone number, email, or name?",
    a: "No. You chat inside Uli’s anonymous two-way chat, so neither side sees the other’s phone number, email, or address. You only share contact details if you choose to type them.",
  },
  {
    q: "What items can I put Uli QR lost-and-found stickers on?",
    a: "Almost anything you carry daily: backpacks, school or work IDs, laptops, luggage, keys, wallets, tumblers, chargers, earbuds, and umbrellas. Each printable A4 PDF comes in three sizes (30 mm, 40 mm, and 55 mm) to fit small and large items.",
  },
  {
    q: "How is Uli different from an AirTag or GPS tracker?",
    a: "Bluetooth trackers like AirTag or Tile cost more per item, need batteries, and rely on nearby devices to ping a location. Uli QR tags have no batteries, work on any smartphone browser, and let an honest finder message you directly—or pair alongside a tracker as a private contact label.",
  },
  {
    q: "What if the printed QR sticker gets wet or scratched?",
    a: "Cover paper stickers with clear tape (or print on waterproof sticker paper) so they hold up against rain and daily wear. Every tag also has a short code printed under the QR that anyone can type on this page—and you can reprint your tags any time.",
  },
  {
    q: "Does Uli cost anything, or do you mail physical stickers?",
    a: "Uli doesn’t ship physical stickers or charge a subscription. You generate printable A4 PDF tag sheets in your account—supporting up to 15 active tags, anonymous chat, scan alerts, and lost mode—and print them on your own printer. Finders never pay or sign up.",
  },
  {
    q: "Is it safe to meet someone returning my lost item?",
    a: "Always meet in a public place—like a campus guard post, coffee shop, or store—and keep messaging inside Uli’s anonymous chat until you are comfortable.",
  },
];

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Uli",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        description: LANDING_DESCRIPTION,
        ...(siteUrl ? { url: siteUrl } : {}),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-3 focus:text-foreground focus:shadow-md"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Logo />
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden min-h-11 px-3 md:inline-flex"
            >
              <Link href="#how-it-works">How it works</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden min-h-11 px-3 sm:inline-flex"
            >
              <Link href="#for-finders">Found a tag?</Link>
            </Button>
            <Suspense fallback={<HeaderAuthFallback />}>
              <HeaderAuthSlot />
            </Suspense>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="bg-dot-grid hero-dot-grid-mask pointer-events-none absolute inset-0"
          />
          <div className="relative mx-auto grid max-w-[1120px] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="flex flex-col gap-6 lg:col-span-6">
              <p className="flex items-center gap-2 font-mono text-caption uppercase tracking-[0.1em] text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-honey-accent"
                />
                Bisaya · &ldquo;Uli&rdquo; means go home or return
              </p>
              <h1 className="font-display text-display font-semibold tracking-tight lg:text-display-lg">
                QR tags that help lost things find their way{" "}
                <em className="italic text-primary">home</em>.
              </h1>
              <p className="max-w-[54ch] text-body-lg text-muted-foreground">
                Print a sheet of QR stickers at home and stick them on your
                backpack, keys, tumbler, or ID. If you leave something behind,
                whoever finds it can scan the tag and message you privately. No
                app needed, and your phone number stays hidden.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Suspense fallback={<HeroPrimaryCtaFallback />}>
                  <HeroPrimaryCtaSlot />
                </Suspense>
                <Button asChild size="lg" variant="secondary">
                  <Link href="#for-finders">Found an item?</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroPreview videoSrc="/uli-demo.mp4" posterSrc="/uli-demo.jpg" />
            </div>
          </div>
        </section>

        {/* How it works — 3-column stationery strip */}
        <section
          id="how-it-works"
          className="scroll-mt-16 border-y bg-card py-14 lg:py-20"
        >
          <div className="mx-auto flex max-w-[1120px] flex-col gap-10 px-4 sm:px-6">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-caption uppercase tracking-[0.1em] text-muted-foreground">
                How it works
              </p>
              <h2 className="font-display text-h1 font-semibold tracking-tight">
                Three steps, one home printer.
              </h2>
              <p className="max-w-[58ch] text-muted-foreground">
                No batteries, subscriptions, or mailed hardware. Just paper,
                clear tape, and a link back to you.
              </p>
            </div>

            <ol className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
              {STEPS.map(({ num, Illustration, title, text }) => (
                <li
                  key={title}
                  className="flex flex-col gap-4 md:px-8 md:first:pl-0 md:last:pr-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-display text-h1 font-semibold text-primary/45 tabular-nums">
                      {num}
                    </span>
                    <Illustration className="size-24" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-h3">{title}</h3>
                    <p className="text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Privacy — Asymmetric editorial + Tag Specimen Slip */}
        <section
          id="privacy"
          className="mx-auto grid max-w-[1120px] scroll-mt-16 items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20"
        >
          <div className="flex flex-col gap-4 lg:col-span-5">
            <p className="font-mono text-caption uppercase tracking-[0.1em] text-muted-foreground">
              Privacy by design
            </p>
            <h2 className="font-display text-h1 font-semibold tracking-tight">
              Only what helps return it. Everything else stays yours.
            </h2>
            <p className="max-w-[54ch] text-muted-foreground">
              Writing your phone number on a bag tag exposes it to everyone who
              walks past. Uli keeps your identity off the sticker, strips GPS
              metadata from uploaded photos, and follows the Philippine Data
              Privacy Act (RA 10173).
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border bg-card shadow-sm lg:col-span-7 dark:shadow-none">
            <div className="flex flex-col gap-4 p-6">
              <p className="font-mono text-caption uppercase tracking-[0.08em] text-muted-foreground">
                Visible to the finder
              </p>
              <dl className="flex flex-col gap-3">
                {VISIBLE_FIELDS.map(({ label, value, isReward }) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <dt className="text-small text-muted-foreground">
                      {label}
                    </dt>
                    <dd
                      className={
                        isReward
                          ? "inline-flex w-fit rounded-sm bg-reward px-2.5 py-0.5 text-small font-medium text-reward-foreground"
                          : "text-small font-medium text-foreground"
                      }
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-4 border-t border-dashed border-input/50 bg-surface-warm p-6">
              <p className="font-mono text-caption uppercase tracking-[0.08em] text-muted-foreground">
                Never shown on a tag page
              </p>
              <dl className="flex flex-col gap-3">
                {PRIVATE_FIELDS.map(({ label, widthClass }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4"
                  >
                    <dt className="text-small text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="flex items-center gap-2 text-caption text-muted-foreground">
                      <span
                        aria-hidden="true"
                        className={`h-3 rounded-xs bg-foreground/20 ${widthClass}`}
                      />
                      <Lock
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className="size-3.5 shrink-0 text-primary"
                      />
                      <span>Hidden</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* For finders */}
        <section
          id="for-finders"
          className="scroll-mt-16 border-y bg-card py-14 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1120px] items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col gap-4 lg:col-span-5">
              <p className="font-mono text-caption uppercase tracking-[0.1em] text-muted-foreground">
                For finders
              </p>
              <h2 className="font-display text-h1 font-semibold tracking-tight">
                Found something with an Uli tag?
              </h2>
              <p className="max-w-[54ch] text-body-lg text-muted-foreground">
                Upload a photo of the QR sticker or type the short code printed
                below it. You can message the owner right away without creating
                an account or sharing your number.
              </p>
              <p className="flex items-start gap-2.5 rounded-r-md border-l-2 border-honey-accent bg-surface-warm p-4 text-small text-foreground">
                <ShieldCheck
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="mt-0.5 size-5 shrink-0 text-primary"
                />
                <span>
                  Meet in a public place, like a campus guard post or a store,
                  when returning an item.
                </span>
              </p>
            </div>

            <div className="lg:col-span-7">
              <FinderLookupCard />
            </div>
          </div>
        </section>

        {/* FAQ — Open editorial split */}
        <section
          id="faq"
          className="mx-auto grid max-w-[1120px] scroll-mt-16 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20"
        >
          <div className="flex flex-col gap-2 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <p className="font-mono text-caption uppercase tracking-[0.1em] text-muted-foreground">
              Common questions
            </p>
            <h2 className="font-display text-h1 font-semibold tracking-tight">
              Answers, plain and simple.
            </h2>
            <p className="text-muted-foreground">
              How printable tags work, what stays private, and how items get
              returned.
            </p>
          </div>
          <div className="lg:col-span-8">
            <Accordion type="single" collapsible className="border-t">
              {FAQ.map(({ q, a }) => (
                <AccordionItem key={q} value={q}>
                  <AccordionTrigger className="min-h-11 text-left text-h4">
                    {q}
                  </AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground">
                    {a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Closing CTA — Stationery card */}
        <section className="mx-auto max-w-[1120px] px-4 pb-16 sm:px-6">
          <div className="relative grid items-center gap-8 overflow-hidden rounded-xl border bg-card p-8 shadow-sm sm:p-10 md:grid-cols-12 lg:gap-10 lg:p-12 dark:shadow-none">
            <div
              aria-hidden="true"
              className="bg-dot-grid hero-dot-grid-mask pointer-events-none absolute inset-0 opacity-60"
            />
            <div className="relative flex flex-col gap-4 md:col-span-6">
              <h2 className="font-display text-h1 font-semibold tracking-tight text-balance">
                Ready to tag what matters?
              </h2>
              <p className="max-w-[52ch] text-muted-foreground">
                Print your first A4 sheet of QR stickers in under a minute. Free
                for up to 15 active tags, with no subscription.
              </p>
              <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
                <Suspense fallback={<ClosingCtaFallback />}>
                  <ClosingCtaSlot />
                </Suspense>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="relative hidden items-center justify-center md:col-span-6 md:flex lg:justify-end"
            >
              <div className="flex items-center gap-4">
                <div className="hidden w-48 -rotate-2 flex-col gap-3 rounded-lg border bg-surface-warm/95 p-3.5 shadow-sm transition-transform duration-200 ease-out hover:rotate-0 lg:flex dark:shadow-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      A4 PDF Sheet
                    </span>
                    <span className="size-2 rounded-full bg-honey-accent" />
                  </div>
                  <ul className="flex flex-col gap-1.5 font-mono text-caption text-foreground tabular-nums">
                    <li className="flex items-center justify-between rounded-sm px-2 py-1 text-muted-foreground">
                      <span>30 mm</span>
                      <span>35 / pg</span>
                    </li>
                    <li className="flex items-center justify-between rounded-sm bg-accent px-2 py-1 font-medium text-accent-foreground">
                      <span>40 mm</span>
                      <span>20 / pg</span>
                    </li>
                    <li className="flex items-center justify-between rounded-sm px-2 py-1 text-muted-foreground">
                      <span>55 mm</span>
                      <span>12 / pg</span>
                    </li>
                  </ul>
                  <div className="flex items-center gap-2 border-t border-dashed pt-2.5">
                    <TumblerTagIllustration className="size-12 shrink-0" />
                    <span className="text-caption leading-snug text-muted-foreground">
                      Prints on any B&amp;W printer
                    </span>
                  </div>
                </div>

                <div className="shrink-0 rotate-2 rounded-lg border-2 border-dashed border-input bg-card/85 p-2 transition-transform duration-200 ease-out hover:rotate-0">
                  <TagSticker code="7KQM-2XPA" className="w-40" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-background">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8 text-small text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Logo />
            <span>· Made in Bukidnon, Philippines</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-4">
            <Link
              href="#how-it-works"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              How it works
            </Link>
            <Link
              href="#privacy"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="#for-finders"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              Found a tag?
            </Link>
            <Link
              href="#faq"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              FAQ
            </Link>
            <Suspense fallback={<FooterAuthFallback />}>
              <FooterAuthSlot />
            </Suspense>
          </nav>
        </div>
      </footer>
    </>
  );
}
