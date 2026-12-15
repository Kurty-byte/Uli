import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleCheck, Gift, Lock, MessageCircle } from "lucide-react";
import { Logo } from "@/components/logo";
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
import {
  CutLine,
  TaggedBackpack,
  TaggedEarbuds,
  TaggedIdCard,
  TaggedLaptop,
  TaggedTumbler,
} from "@/components/landing/journey-art";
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
    title: "Print your stickers",
    text: "Make a sheet of stickers in your account and print it at home or at a print shop. Pick small, medium or large.",
  },
  {
    title: "Stick them on your things",
    text: "Put one on your bag, ID, laptop, keys or tumbler. A layer of clear tape keeps it safe from rain.",
  },
  {
    title: "Scan once to set it up",
    text: "Scan your own sticker and say what the item is. You can add a short note or a reward. By default, we email you whenever someone scans it.",
  },
];

const SHEET_CODES = [
  "a1Qm", "k2Xp", "r3Az", "t4Lc", "w5Yd", "n6Ke", "h7Vb", "z8Ju", "c9Fs",
];

const VISIBLE_FIELDS = [
  { label: "Item", value: "Blue tumbler (with photo)" },
  { label: "Owner note", value: "“It was a gift from my lola.”" },
  { label: "Reward", value: "₱500 (optional)", isReward: true },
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
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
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
        {/* Hero: one lost tumbler starts its trip home along the cut line */}
        <section className="relative overflow-x-clip [--hero:clamp(2.625rem,8vw,7.25rem)]">
          <div className="relative mx-auto max-w-[1280px] px-4 pt-10 pb-14 sm:px-6 lg:pt-8 lg:pb-16">
            <CutLine
              d="M-100 64H18C30 64 28 88 46 88S60 60 72 60S88 78 88 101"
              className="cut-line-draw hidden lg:block"
            />
            <h1 className="relative font-display text-[length:var(--hero)] leading-none font-semibold tracking-[-0.025em] text-balance lg:text-wrap">
              Lost things can find their{" "}
              <br className="hidden lg:block" />
              way <span className="text-primary">home</span>
            </h1>

            <div className="mt-6 grid gap-x-8 gap-y-12 lg:mt-8 lg:grid-cols-12 lg:gap-y-10">
              <div className="flex flex-col gap-5 lg:col-span-5 lg:col-start-8 lg:mt-[calc(var(--hero)*-0.85)]">
                <p className="max-w-[54ch] text-body-lg text-pretty text-muted-foreground">
                  Put a free sticker on your tumbler today. If you lose it, whoever
                  finds it scans the sticker and sends you a message. They
                  don&apos;t need an app, and they never see your number.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Suspense fallback={<HeroPrimaryCtaFallback />}>
                    <HeroPrimaryCtaSlot />
                  </Suspense>
                  <Button asChild size="lg" variant="secondary">
                    <Link href="/found">Found something?</Link>
                  </Button>
                </div>
              </div>

              <div className="relative flex flex-col items-start gap-16 sm:items-center lg:contents">
                {/* Reaches past the hero, behind the tumbler in the next section */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 -bottom-[174px] sm:-bottom-[214px] lg:hidden"
                >
                  <CutLine d="M40 11C62 11.9 86 16.5 84 22C82 28.4 7 26.6 7 36.7V53.2C7 69.7 93 62.3 93 72.4C93 81 76 84 75 91C74.3 96 62 98.5 50 100" className="cut-line-trail" />
                  <div className="cut-line-rider absolute inset-0">
                    <TagSticker
                      code="k7QmX2pAz9"
                      variant="mark"
                      className="w-9 -translate-1/2 shadow-[var(--shadow-sticker)] dark:shadow-none"
                    />
                  </div>
                </div>
                <figure className="relative flex w-[56%] max-w-[300px] flex-col items-center gap-6 lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:w-full lg:justify-self-center">
                  <TaggedTumbler className="w-full -rotate-6" />
                  <figcaption className="bg-background px-2 text-h4 font-bold">
                    Left at the library
                  </figcaption>
                </figure>

                <figure className="relative flex w-[272px] flex-col items-center gap-6 self-end sm:self-center lg:col-span-3 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:w-full lg:max-w-[290px] lg:self-start">
                  <div
                    aria-hidden="true"
                    className="flex w-full rotate-2 flex-col gap-3.5 rounded-[2.25rem] border-[7px] border-foreground/90 bg-card px-4 xl:px-5 pt-7 pb-16 shadow-md dark:border-input dark:shadow-none"
                  >
                    <p className="text-small text-muted-foreground">
                      You found something that belongs to someone.
                    </p>
                    <p className="text-h2">Blue tumbler</p>
                    <p>&ldquo;It was a gift from my lola. Thank you for returning it!&rdquo;</p>
                    <p className="flex items-center gap-2 rounded-sm bg-reward px-2.5 py-2 text-small font-medium text-reward-foreground">
                      <Gift strokeWidth={1.75} className="size-4 shrink-0" />
                      Reward offered: ₱500
                    </p>
                    <p className="flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-small font-medium whitespace-nowrap xl:text-label text-primary-foreground">
                      <MessageCircle strokeWidth={1.75} className="size-5" />
                      Message the owner
                    </p>
                  </div>
                  <figcaption className="bg-background px-2 text-h4 font-bold">
                    Scanned by a classmate
                  </figcaption>
                </figure>

                <figure className="relative flex w-full max-w-[400px] flex-col gap-3 lg:col-span-5 lg:col-start-8 lg:self-end lg:justify-self-end">
                  <p className="w-fit max-w-[85%] rounded-[18px] rounded-bl-sm border bg-card px-4 py-3">
                    Hi! I found your tumbler by the library.
                  </p>
                  <p className="w-fit max-w-[85%] self-end rounded-[18px] rounded-br-sm bg-primary px-4 py-3 text-primary-foreground">
                    Thank you! Can we meet at the main gate?
                  </p>
                  <figcaption className="mt-3 w-fit bg-background px-2 text-h4 font-bold">
                    You get the message
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* The trip ends: the same tumbler, back on the table */}
        <section className="relative overflow-hidden">
          <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-32 lg:pb-24">
            <CutLine
              d="M88 -1C88 12 76 10 62 10S39 14 39 30C39 40 35 45 29.2 47"
              className="cut-line-scroll hidden lg:block"
            />
            <div
              aria-hidden="true"
              className="relative mx-auto aspect-[640/500] w-full max-w-[480px] lg:col-span-7 lg:max-w-[640px]"
            >
              <svg
                viewBox="0 0 640 500"
                stroke="var(--foreground)"
                strokeWidth="3"
                strokeLinejoin="round"
                className="absolute inset-0 size-full fill-[#E9D6B4] dark:fill-[#6E4B11]"
              >
                <path d="M62 420h26l-8 78H66zM552 420h26l-4 78h-14z" />
                <rect x="2" y="400" width="636" height="28" rx="6" />
              </svg>
              <TaggedIdCard className="absolute bottom-[20%] left-[1%] w-[38%]" />
              <TaggedEarbuds className="absolute bottom-[19.8%] left-[63%] w-[28.5%]" />
              <TaggedTumbler className="absolute bottom-[19.2%] left-[27%] w-[46%]" />
            </div>
            <div className="flex flex-col gap-5 lg:col-span-5">
              <h2 className="font-display text-display font-semibold tracking-tight text-balance lg:text-display-lg">
                Back where it belongs
              </h2>
              <p className="max-w-[54ch] text-body-lg text-pretty text-muted-foreground">
                You two agree on a public place to meet, and your tumbler comes
                home. In Bisaya, &ldquo;uli&rdquo; means to return or to go
                home.
              </p>
              <div className="flex max-w-[440px] flex-col gap-2 rounded-md bg-success p-4 text-success-foreground">
                <p className="flex items-center gap-2 font-medium">
                  <CircleCheck
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-5 shrink-0"
                  />
                  This item was marked as returned.
                </p>
                <p>Owner&apos;s note: &ldquo;My lola will be so happy!&rdquo;</p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-16 overflow-hidden border-y bg-card"
        >
          <div className="mx-auto grid max-w-[1280px] gap-x-12 gap-y-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-y-8 lg:pt-20 lg:pb-0">
            <div className="flex flex-col gap-3 lg:col-span-5 lg:col-start-5">
              <h2 className="font-display text-display font-semibold tracking-tight">
                Print, stick, scan
              </h2>
              <p className="max-w-[58ch] text-body-lg text-muted-foreground">
                No batteries, no monthly fee, nothing to buy. Just paper, tape
                and a printer.
              </p>
            </div>

            {/* A printed sheet with one sticker already peeled off */}
            <div
              aria-hidden="true"
              className="self-center lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:pb-20"
            >
              <ul className="mx-auto grid max-w-[380px] -rotate-2 grid-cols-3 gap-3 rounded-sm border bg-white p-5 shadow-md dark:shadow-none">
                {SHEET_CODES.map((code, i) => (
                  <li
                    key={code}
                    className="border-2 border-dashed border-[#757068] p-1.5"
                  >
                    <TagSticker
                      code={code}
                      variant="mark"
                      className={i === 4 ? "invisible" : "ring-0"}
                    />
                    <span className="block text-center font-mono text-[10px] text-black">
                      {i === 4 ? "" : code}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <ol className="flex flex-col divide-y self-start border-y lg:col-span-5 lg:col-start-5 lg:mb-20">
              {STEPS.map(({ title, text }, i) => (
                <li key={title} className="flex flex-col gap-1.5 py-5">
                  <h3 className="text-h3">
                    {i + 1}. {title}
                  </h3>
                  <p className="max-w-[58ch] text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>

            <figure className="mx-auto flex w-full max-w-[280px] flex-col gap-3 lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-1 lg:pb-20">
              <video
                src="/uli-demo.mp4"
                poster="/uli-demo.jpg"
                controls
                playsInline
                preload="none"
                aria-label="Uli demo video"
                className="aspect-[9/16] w-full rounded-lg border bg-[#F8F5EF] shadow-md dark:shadow-none"
              />
              <figcaption className="text-center text-small text-muted-foreground">
                Watch the 1-min demo
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Privacy — Asymmetric editorial + Tag Specimen Slip */}
        <section
          id="privacy"
          className="mx-auto grid max-w-[1280px] scroll-mt-16 items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20"
        >
          <div className="flex flex-col gap-4 lg:col-span-5">
            <h2 className="font-display text-h1 font-semibold tracking-tight text-balance">
              Finders see the item, never you
            </h2>
            <p className="max-w-[54ch] text-pretty text-muted-foreground">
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
              <p className="text-label font-medium">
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
              <p className="text-label font-medium">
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
                        className="size-4 shrink-0 text-primary"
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
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <h2 className="font-display text-h3 font-semibold tracking-tight">
              Found something with an Uli sticker?
            </h2>
            <Button asChild size="lg" variant="secondary">
              <Link href="/found">
                Contact the owner
                <ArrowRight
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5"
                />
              </Link>
            </Button>
          </div>
        </section>

        {/* FAQ — Open editorial split */}
        <section
          id="faq"
          className="mx-auto grid max-w-[1280px] scroll-mt-16 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20"
        >
          <div className="flex flex-col gap-2 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <h2 className="font-display text-h1 font-semibold tracking-tight">
              Common questions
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
                  <AccordionTrigger className="min-h-12 items-center text-left text-h4 transition-colors">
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

        {/* Closing CTA */}
        <section className="overflow-hidden bg-[#CCD9E6] dark:bg-accent">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-4 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-20">
            <div className="flex flex-col gap-5 lg:col-span-6 lg:pb-20">
              <h2 className="font-display text-display font-semibold tracking-tight text-balance lg:text-display-lg">
                Put a sticker on it before it goes missing
              </h2>
              <p className="max-w-[52ch] text-body-lg">
                Free for up to 15 items. The stickers print fine in black and
                white.
              </p>
              <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row">
                <Suspense fallback={<ClosingCtaFallback />}>
                  <ClosingCtaSlot />
                </Suspense>
              </div>
            </div>
            <div className="relative h-[240px] sm:h-[300px] lg:col-span-6 lg:h-auto">
              <TaggedLaptop className="absolute -bottom-5 left-0 w-[68%] max-w-[420px] -rotate-6" />
              <TaggedBackpack className="absolute right-[4%] -bottom-3 w-[40%] max-w-[240px] rotate-6" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-background">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-8 text-small text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Logo />
            <span>Made in Bukidnon, Philippines</span>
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
