import Link from "next/link";
import { Check, Clock, Download, Eye, EyeOff, Lock, MessageCircle, ScanLine, Tag } from "lucide-react";
import { Logo } from "@/components/logo";
import { AccountDeletedToast } from "@/components/account-deleted-toast";
import { TagSticker } from "@/components/tag-sticker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { findTag } from "@/lib/find-tag";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const STEPS = [
  { icon: Download, title: "Print", text: "Download a free sheet of QR tags and print it on any printer." },
  { icon: Tag, title: "Stick", text: "Put a tag on your bag, ID, keys, umbrella or laptop." },
  { icon: ScanLine, title: "Claim", text: "Scan each tag once and name the item. It takes under a minute." },
];

const FINDER_SEES = ["The item's name and photo", "Your note, like “My ID is inside”", "Your reward, if you set one"];
const STAYS_PRIVATE = ["Your name", "Your phone number and email", "Your school, section or address"];

const PLANS = [
  { name: "Free", price: "₱0", period: "", for: "Individuals", live: true, features: ["Up to 10 active tags", "Printable PDF tags", "Anonymous chat", "Scan alerts and lost mode"] },
  { name: "Plus", price: "₱49", period: "/month", for: "Individuals and families", live: false, features: ["Unlimited tags", "Custom tag designs", "Scan history", "Family sharing"] },
  { name: "Teams", price: "₱499", period: "/month", for: "Businesses and departments", live: false, features: ["Shared dashboard", "Members and roles", "Bulk tags", "CSV export"] },
];

const FAQ = [
  { q: "Does the finder need an app?", a: "No. Any phone camera opens the tag in the browser. The finder doesn't need an account either." },
  { q: "Can the finder see my number?", a: "No. You chat inside Uli. You only share contact details if you choose to type them." },
  { q: "What if the sticker gets scratched?", a: "Each tag has a short code printed under the QR. Anyone can type it at uli.vercel.app. You can also reprint your tags any time." },
  { q: "Is Uli really free?", a: "Getting your things back is always free. Plus and Teams add more tags and features for people who need them." },
];

export default function Home() {
  return (
    <>
      <AccountDeletedToast />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:p-3">
        Skip to content
      </a>
      <header className="mx-auto flex max-w-[1120px] items-center justify-between px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="#how-it-works">How it works</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-[1120px] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div className="flex flex-col gap-6">
            <h1 className="text-display lg:text-display-lg">Lost it? Let it find its way home.</h1>
            <p className="max-w-[65ch] text-body-lg text-muted-foreground">
              <em className="not-italic font-medium text-foreground">Uli</em> is Bisaya for “go home.” Free QR tags let honest
              finders message you, without sharing your number.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/sign-up">Get free tags</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="#how-it-works">How it works</Link>
              </Button>
            </div>
          </div>
          <figure className="flex flex-col items-center gap-4 justify-self-center">
            {/* Dashed outline echoes the cut line on the printable sheet. */}
            <div className="-rotate-3 rounded-lg border-2 border-dashed border-input p-3">
              <TagSticker code="k7QmX2pAz9" className="w-60 sm:w-72" />
            </div>
            <figcaption className="max-w-[32ch] text-center text-small text-muted-foreground">
              Each tag has a code under the QR, so anyone can type it if the sticker gets scratched.
            </figcaption>
          </figure>
        </section>

        {/* Print, stick, claim */}
        <section id="how-it-works" className="scroll-mt-4 bg-card py-12 lg:py-20">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-8 px-4 sm:px-6">
            <h2 className="text-h2">Covered in three steps</h2>
            <ol className="grid gap-6 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="flex flex-col gap-3">
                  <span className="flex size-12 items-center justify-center rounded-md bg-accent text-accent-foreground">
                    <Icon aria-hidden="true" strokeWidth={1.75} className="size-6" />
                  </span>
                  <h3 className="text-h3">
                    <span className="sr-only">Step {i + 1}: </span>
                    {title}
                  </h3>
                  <p className="text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto flex max-w-[1120px] scroll-mt-4 flex-col gap-8 px-4 py-12 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-2">
            <h2 className="text-h2">Private by default</h2>
            <p className="max-w-[65ch] text-muted-foreground">
              Uli follows the Data Privacy Act (RA 10173). The finder’s details stay private too.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <PrivacyList icon={Eye} itemIcon={Check} title="What a finder sees" items={FINDER_SEES} />
            <PrivacyList icon={EyeOff} itemIcon={Lock} title="What stays private" items={STAYS_PRIVATE} />
          </div>
        </section>

        {/* For finders */}
        <section id="for-finders" className="scroll-mt-4 bg-card py-12 lg:py-20">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 sm:px-6">
            <MessageCircle aria-hidden="true" strokeWidth={1.75} className="size-8 text-primary" />
            <h2 className="text-h2">Found something with an Uli tag?</h2>
            <p className="max-w-[65ch] text-body-lg text-muted-foreground">
              Scan the QR with your phone camera. You’ll see the item and a button to message the owner. No app, no
              sign-up, and your number stays private. Meet in a public place, like a guard post or a store.
            </p>
            <form action={findTag} className="flex max-w-md flex-col gap-2">
              <Label htmlFor="tag-code">QR won’t scan? Type the code under it.</Label>
              <div className="flex gap-2">
                <Input id="tag-code" name="code" required autoComplete="off" autoCapitalize="off" spellCheck={false}
                  placeholder="k7QmX2pAz9" className="font-mono" />
                <Button type="submit">Find item</Button>
              </div>
            </form>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto flex max-w-[1120px] scroll-mt-4 flex-col gap-8 px-4 py-12 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-2">
            <h2 className="text-h2">Pricing</h2>
            <p className="text-muted-foreground">Finders never pay, and messaging is never behind a paywall.</p>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <li
                key={p.name}
                className={cn("flex flex-col gap-4 rounded-md border bg-card p-6 shadow-sm dark:shadow-none", p.live && "border-2 border-primary")}
              >
                <div className="flex flex-col gap-1">
                  <h3 className="flex items-center justify-between gap-2 text-h3">
                    {p.name}
                    {!p.live && (
                      <Badge variant="unclaimed">
                        <Clock aria-hidden="true" strokeWidth={1.75} />
                        Coming soon
                      </Badge>
                    )}
                  </h3>
                  <p className="text-small text-muted-foreground">{p.for}</p>
                </div>
                <p className="tabular-nums">
                  <span className="text-h1">{p.price}</span>
                  <span className="text-muted-foreground">{p.period}</span>
                </p>
                <ul className="flex flex-col gap-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-5 shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                {p.live && (
                  <Button asChild className="mt-auto">
                    <Link href="/sign-up">Get free tags</Link>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-card py-12 lg:py-20">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 sm:px-6">
            <h2 className="text-h2">Questions</h2>
            <Accordion type="single" collapsible>
              {FAQ.map(({ q, a }) => (
                <AccordionItem key={q} value={q}>
                  <AccordionTrigger className="min-h-11 text-h4">{q}</AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground">{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1120px] flex-col gap-4 px-4 py-8 text-small text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Uli · Made in Bukidnon, Philippines</p>
        <nav aria-label="Footer" className="flex gap-4">
          <Link href="#privacy" className="inline-flex min-h-11 items-center hover:text-foreground">Privacy</Link>
          <Link href="#faq" className="inline-flex min-h-11 items-center hover:text-foreground">FAQ</Link>
          <Link href="/sign-in" className="inline-flex min-h-11 items-center hover:text-foreground">Sign in</Link>
        </nav>
      </footer>
    </>
  );
}

function PrivacyList({ icon: Icon, itemIcon: ItemIcon, title, items }: { icon: typeof Eye; itemIcon: typeof Eye; title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-4 rounded-md border bg-card p-6 shadow-sm dark:shadow-none">
      <h3 className="flex items-center gap-2 text-h3">
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-6 text-primary" />
        {title}
      </h3>
      <ul className="flex flex-col gap-2">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-2">
            <ItemIcon aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
