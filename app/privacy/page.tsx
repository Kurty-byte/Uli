import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "What Uli collects, why, who helps run it, how long it is kept, and your rights under the Data Privacy Act of 2012.",
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "December 11, 2026";
const CONTACT_NAME = "Kurt Velasco";
const CONTACT_EMAIL = "kurtvelasco144@gmail.com";

const IN_SHORT = [
  "We only collect what we need to get your things back to you.",
  "Finders never see your name, email or phone number, and you never see theirs.",
  "A finder's location is sent only if they tap to share it.",
  "Chats are deleted 90 days after they close.",
  "You can download or delete your data any time in Settings.",
];

const PROVIDERS = [
  { name: "Supabase", use: "database, sign-in and photo storage" },
  { name: "Vercel", use: "hosting the website" },
  { name: "Resend", use: "sending alert and sign-in emails" },
  { name: "Cloudflare Turnstile", use: "checking that finder messages aren't from spam bots" },
  { name: "Google", use: "sign-in, only if you choose “Continue with Google”" },
];

const RIGHTS = [
  "Know what we collect and why (this page).",
  "See a copy of your data.",
  "Fix data that is wrong.",
  "Have your data deleted.",
  "Object to how we use it.",
  "Get your data in a file you can take elsewhere.",
  "File a complaint with the National Privacy Commission.",
];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-3">
      <h2 className="font-display text-h2 font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

const listClass = "flex list-disc flex-col gap-2 pl-5 marker:text-primary";

export default function PrivacyPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[680px] flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between py-2">
        <Logo />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-small text-primary underline-offset-4 hover:underline"
        >
          Back to home
        </Link>
      </header>

      <main className="flex flex-col gap-10 pt-6 pb-16 text-foreground">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-h1 font-semibold tracking-tight lg:text-display">
            Privacy notice
          </h1>
          <p className="text-small text-muted-foreground">
            Last updated {LAST_UPDATED}
          </p>
        </div>

        <aside
          aria-labelledby="in-short"
          className="flex flex-col gap-3 rounded-r-md border-l-2 border-honey-accent bg-surface-warm p-5"
        >
          <h2 id="in-short" className="text-h4 font-semibold">
            In short
          </h2>
          <ul className={listClass}>
            {IN_SHORT.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </aside>

        <Section id="who" title="Who runs Uli">
          <p>
            Uli is run by {CONTACT_NAME}, an independent developer in Bukidnon,
            Philippines, who is responsible for your personal data under the
            Data Privacy Act of 2012. For any privacy question or request,
            email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <Section id="collect" title="What we collect">
          <h3 className="text-h4 font-semibold">If you have an account</h3>
          <ul className={listClass}>
            <li>Your email address, to sign you in and send you alerts.</li>
            <li>Your display name and profile photo, if you add them.</li>
            <li>
              Your items: name, photo, note and reward, which finders see when
              they scan the sticker.
            </li>
            <li>Your sticker codes, alert settings and the messages you send.</li>
          </ul>

          <h3 className="text-h4 font-semibold">When someone scans a sticker</h3>
          <ul className={listClass}>
            <li>The time, and the city and country the scan came from.</li>
            <li>
              A scrambled code made from the browser type, to count repeat
              scans. We don&apos;t store the internet (IP) address.
            </li>
          </ul>

          <h3 className="text-h4 font-semibold">If you found something</h3>
          <ul className={listClass}>
            <li>The messages and photos you choose to send the owner.</li>
            <li>
              Your location, only if you tap the button to share it. Share it
              only if you&apos;re comfortable.
            </li>
            <li>
              A small cookie on your phone that keeps your chat open for up to
              90 days. We only store a scrambled copy of it.
            </li>
            <li>We never ask for your name, email or phone number.</li>
          </ul>

          <p>
            We remove hidden location info from every photo before we store it.
          </p>
        </Section>

        <Section id="why" title="Why we use it">
          <ul className={listClass}>
            <li>To run your account and sign you in.</li>
            <li>To show the finder page when someone scans your sticker.</li>
            <li>To let owners and finders message each other.</li>
            <li>
              To email you about new messages and scans. You can turn these off
              in Settings.
            </li>
            <li>To stop spam and abuse.</li>
          </ul>
          <p>
            We don&apos;t sell your data, show ads, or use it for marketing.
          </p>
        </Section>

        <Section id="providers" title="Who helps us run Uli">
          <p>
            These services handle data only to do their job for Uli. Your data
            is stored and processed outside the Philippines, mainly in Japan.
          </p>
          <ul className={listClass}>
            {PROVIDERS.map(({ name, use }) => (
              <li key={name}>
                <span className="font-medium">{name}</span>: {use}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="keep" title="How long we keep it">
          <ul className={listClass}>
            <li>Chats close after 30 days with no new messages.</li>
            <li>
              Closed or returned chats, with their photos and shared locations,
              are deleted 90 days after they close.
            </li>
            <li>
              Your account, items, stickers and scan records stay until you
              delete your account. Deleting it removes all of them.
            </li>
          </ul>
        </Section>

        <Section id="rights" title="Your rights">
          <p>Under the Data Privacy Act of 2012, you can:</p>
          <ul className={listClass}>
            {RIGHTS.map((right) => (
              <li key={right}>{right}</li>
            ))}
          </ul>
          <p>
            If you have an account, you can download or delete your data in{" "}
            <Link
              href="/dashboard/settings"
              className="text-primary underline underline-offset-4"
            >
              Settings
            </Link>
            . For anything else, or if you found something and want your
            messages removed, email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
            . You can also contact the{" "}
            <a
              href="https://privacy.gov.ph"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-4"
            >
              National Privacy Commission
            </a>
            .
          </p>
        </Section>

        <Section id="changes" title="Changes to this notice">
          <p>
            If we change how we handle your data, we&apos;ll update this page
            and the date at the top.
          </p>
        </Section>
      </main>
    </div>
  );
}
