import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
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
  "Free QR stickers for your bag, keys, ID and more. Print them at home. Whoever finds your lost item can message you without seeing your number.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const STEPS = [
  {
    num: "01",
    Illustration: EmptyTagsIllustration,
    title: "Print your stickers",
    text: "Make a sheet of stickers in your account and print it at home or at a print shop. Pick small, medium or large.",
  },
  {
    num: "02",
    Illustration: BackpackTagIllustration,
    title: "Stick them on your things",
    text: "Put one on your bag, ID, laptop, keys or tumbler. A layer of clear tape keeps it safe from rain.",
  },
  {
    num: "03",
    Illustration: KeysTagIllustration,
    title: "Scan once to set it up",
    text: "Scan your own sticker and say what the item is. You can add a short note or a reward. By default, we email you whenever someone scans it.",
  },
];

const VISIBLE_FIELDS = [
  { label: "Item", value: "Black Jansport backpack (with photo)" },
  { label: "Owner note", value: "“My school ID and notes are inside.”" },
  { label: "Reward", value: "₱300 (optional)", isReward: true },
];

const PRIVATE_FIELDS = [
  { label: "Your name", widthClass: "w-28" },
  { label: "Phone and email", widthClass: "w-36" },
  { label: "School or address", widthClass: "w-32" },
  { label: "Where your photo was taken", widthClass: "w-24" },
];

const FAQ = [
  {
    q: "Does the person who finds my item need an app?",
    a: "No. They scan the sticker with their phone camera and a page opens in their browser. If the camera won’t read it, they can type the short code printed under the sticker. No app, no sign-up.",
  },
  {
    q: "Will the finder see my name or number?",
    a: "No. You talk through messages inside Uli, so neither of you sees the other’s number, email or address. You only share them if you want to.",
  },
  {
    q: "What can I put an Uli sticker on?",
    a: "Almost anything you carry: bags, IDs, laptops, luggage, keys, wallets, tumblers, chargers, earphones and umbrellas. Stickers come in small, medium and large.",
  },
  {
    q: "How is this different from a tracker?",
    a: "A tracker costs money for each item, needs a battery, and shows you where the item is. Uli stickers are free, never need charging, and let the person who finds your item message you. You can use both.",
  },
  {
    q: "What if the sticker gets wet or scratched?",
    a: "Cover it with clear tape to protect it from rain and daily wear. If the QR code still gets damaged, the finder can type the short code printed under it. You can reprint your stickers any time.",
  },
  {
    q: "Does Uli cost anything?",
    a: "No. Uli is free for up to 15 items at a time. You print the stickers yourself, so there’s nothing to buy or ship. People who find your things never pay or sign up.",
  },
  {
    q: "Is it safe to meet the person returning my item?",
    a: "Meet in a public place, like a guard post, a café or a store. Keep talking through Uli’s messages until you feel comfortable.",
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
              <Link href="/found">Found something?</Link>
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
                In Bisaya, &ldquo;uli&rdquo; means to return or to go home.
              </p>
              <h1 className="font-display text-display font-semibold tracking-tight lg:text-display-lg">
                Help your lost things find their way{" "}
                <em className="italic text-primary">home</em>.
              </h1>
              <p className="max-w-[54ch] text-body-lg text-muted-foreground">
                Print stickers at home and put them on your bag, keys, ID or
                tumbler. If you lose something, whoever finds it scans the
                sticker with their phone and sends you a message. They
                don&apos;t need an app, and they never see your number.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Suspense fallback={<HeroPrimaryCtaFallback />}>
                  <HeroPrimaryCtaSlot />
                </Suspense>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/found">Found something?</Link>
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
                Three easy steps.
              </h2>
              <p className="max-w-[58ch] text-muted-foreground">
                No batteries, no monthly fee, nothing to buy. Just paper, tape
                and a printer.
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
              Your privacy
            </p>
            <h2 className="font-display text-h1 font-semibold tracking-tight">
              Only what helps return it. Everything else stays yours.
            </h2>
            <p className="max-w-[54ch] text-muted-foreground">
              Writing your phone number on a bag lets anyone who walks past see
              it. Your Uli sticker doesn&apos;t show your name or number. We
              also remove location info from photos you upload, and we follow
              Philippine privacy law.
            </p>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 w-fit items-center text-small font-medium text-primary underline underline-offset-4"
            >
              Read the full privacy notice
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border bg-card shadow-sm lg:col-span-7 dark:shadow-none">
            <div className="flex flex-col gap-4 p-6">
              <p className="font-mono text-caption uppercase tracking-[0.08em] text-muted-foreground">
                What the finder sees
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
                What the finder never sees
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
                        className={`hidden h-3 rounded-xs bg-foreground/20 sm:block ${widthClass}`}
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

        {/* For finders — the lookup form lives on /found */}
        <section className="border-y bg-card">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <h2 className="font-display text-h3 font-semibold tracking-tight">
              Found something with an Uli sticker?
            </h2>
            <Button asChild size="lg">
              <Link href="/found">
                Contact the owner
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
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
              How the stickers work, what stays private, and how you get your
              things back.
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
                Ready to tag your things?
              </h2>
              <p className="max-w-[52ch] text-muted-foreground">
                Print your first sheet of stickers in about a minute. Free for
                up to 15 items.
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
                      Sticker sheet
                    </span>
                    <span className="size-2 rounded-full bg-honey-accent" />
                  </div>
                  <ul className="flex flex-col gap-1.5 font-mono text-caption text-foreground tabular-nums">
                    <li className="flex items-center justify-between rounded-sm px-2 py-1 text-muted-foreground">
                      <span>Small</span>
                      <span>35 per sheet</span>
                    </li>
                    <li className="flex items-center justify-between rounded-sm bg-accent px-2 py-1 font-medium text-accent-foreground">
                      <span>Medium</span>
                      <span>20 per sheet</span>
                    </li>
                    <li className="flex items-center justify-between rounded-sm px-2 py-1 text-muted-foreground">
                      <span>Large</span>
                      <span>12 per sheet</span>
                    </li>
                  </ul>
                  <div className="flex items-center gap-2 border-t border-dashed pt-2.5">
                    <TumblerTagIllustration className="size-12 shrink-0" />
                    <span className="text-caption leading-snug text-muted-foreground">
                      Prints in black and white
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
              href="/guide"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              Guide
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/found"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              Found something?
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
