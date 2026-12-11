import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import { CHAT_IDLE_EXPIRY_DAYS, CHAT_RETENTION_DAYS } from "@/lib/chat/expiration";
import { STICKER_SIZE_IDS, STICKER_SIZES } from "@/lib/tags/sticker-sizes";

export const metadata: Metadata = {
  title: "How to use Uli",
  description:
    "Make and print Uli stickers, turn on lost mode, chat with finders and manage your tags.",
  alternates: { canonical: "/guide" },
};

const CONTENTS = [
  { id: "start", title: "Get started" },
  { id: "print", title: "Print your stickers" },
  { id: "lost", title: "Lost mode and what finders see" },
  { id: "chats", title: "Chats and alerts" },
  { id: "manage", title: "Manage your tags" },
];

// Screenshots are real 390px-wide mobile captures (demo account), scaled to 520×1125.
const SHOT_WIDTH = 520;
const SHOT_HEIGHT = 1125;

function Section({
  id,
  title,
  shot,
  children,
}: {
  id: string;
  title: string;
  shot: { src: string; alt: string };
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-3">
      <h2 className="font-display text-h2 font-semibold tracking-tight">
        {title}
      </h2>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
        <figure className="mx-auto w-[220px] shrink-0 sm:mx-0 sm:w-[200px]">
          <Image
            src={shot.src}
            alt={shot.alt}
            width={SHOT_WIDTH}
            height={SHOT_HEIGHT}
            sizes="220px"
            className="h-auto w-full rounded-[1.75rem] border-[6px] border-foreground/85 bg-card shadow-sm"
          />
        </figure>
      </div>
    </section>
  );
}

const listClass = "flex list-disc flex-col gap-2 pl-5 marker:text-primary";
const stepsClass =
  "flex list-decimal flex-col gap-2 pl-5 marker:font-semibold marker:text-primary";

export default function GuidePage() {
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
            How to use Uli
          </h1>
          <p className="text-muted-foreground">
            Everything you need to tag your things and get them back.
          </p>
        </div>

        <nav
          aria-labelledby="contents"
          className="flex flex-col gap-3 rounded-r-md border-l-2 border-honey-accent bg-surface-warm p-5"
        >
          <h2 id="contents" className="text-h4 font-semibold">
            On this page
          </h2>
          <ol className={stepsClass}>
            {CONTENTS.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Section
          id="start"
          title="Get started"
          shot={{
            src: "/guide/start.webp",
            alt: "The New tag form with an item name, photo and a message to the finder filled in.",
          }}
        >
          <p>There are two ways to tag an item. Pick whichever suits you.</p>
          <h3 className="text-h4 font-semibold">Tag one item now</h3>
          <ol className={stepsClass}>
            <li>Sign in and open Tags.</li>
            <li>Tap New tag and add the item&apos;s name and a photo.</li>
            <li>Download its sticker, print it and stick it on the item.</li>
          </ol>
          <h3 className="text-h4 font-semibold">Print spares, claim later</h3>
          <ol className={stepsClass}>
            <li>Download a sheet of blank stickers (see below).</li>
            <li>Stick one on an item whenever you like.</li>
            <li>
              Tap Scan QR to claim and point your camera at the sticker. You can
              also upload a photo of it or type the code printed under the QR.
            </li>
          </ol>
        </Section>

        <Section
          id="print"
          title="Print your stickers"
          shot={{
            src: "/guide/print.webp",
            alt: "The Download tag sheet panel with Small, Medium and Large sticker sizes.",
          }}
        >
          <p>
            Sheets come as an A4 PDF with cut lines, ready for any printer. Pick
            a size:
          </p>
          <ul className={listClass}>
            {STICKER_SIZE_IDS.map((id) => {
              const s = STICKER_SIZES[id];
              return (
                <li key={id}>
                  {s.label}: {s.sizeMm} × {s.sizeMm} mm, {s.perSheet} per sheet
                </li>
              );
            })}
          </ul>
          <p>A single sticker can also be downloaded as a PNG or PDF.</p>
          <h3 className="text-h4 font-semibold">Tips</h3>
          <ul className={listClass}>
            <li>Print at 100% (actual size) so the stickers come out the right size.</li>
            <li>Cover the sticker with clear tape so rain and rubbing don&apos;t wear it off.</li>
            <li>Put it where a finder will notice it, like inside a lid or on a tag.</li>
            <li>Use a bigger size on rough or curved surfaces so it still scans.</li>
          </ul>
        </Section>

        <Section
          id="lost"
          title="Lost mode and what finders see"
          shot={{
            src: "/guide/lost.webp",
            alt: "What a finder sees: a reported-lost banner, the item photo, the owner's note, the reward and a Message the owner button.",
          }}
        >
          <p>
            Turn on Lost mode for an item as soon as you notice it&apos;s
            missing. It&apos;s the switch at the bottom of the item&apos;s card.
          </p>
          <ul className={listClass}>
            <li>
              <strong>Lost mode on:</strong> a finder who scans the sticker sees
              the item&apos;s name, photo, your note and any reward, and can send
              you a message, a photo and their location.
            </li>
            <li>
              <strong>Lost mode off:</strong> the finder only sees that the item
              hasn&apos;t been reported lost, and can&apos;t message you.
            </li>
          </ul>
          <p>
            Finders never see your name, email or phone number, and you never
            see theirs. To check what a finder sees, choose Preview finder page
            from the item&apos;s menu.
          </p>
        </Section>

        <Section
          id="chats"
          title="Chats and alerts"
          shot={{
            src: "/guide/chats.webp",
            alt: "An anonymous chat between the finder and the owner, with the Returned button at the top.",
          }}
        >
          <ul className={listClass}>
            <li>Finder messages show up in Messages, where you can reply.</li>
            <li>
              Got it back? Tap Returned at the top of the chat and leave the
              finder a thank-you note.
            </li>
            <li>
              If a chat feels like spam or abuse, open the chat&apos;s ⋮ menu and
              choose Report spam &amp; block.
            </li>
            <li>
              A chat closes after {CHAT_IDLE_EXPIRY_DAYS} days with no messages.
              Closed chats are deleted {CHAT_RETENTION_DAYS} days later.
            </li>
          </ul>
          <p>
            In Settings you can turn on email alerts for each finder message,
            and scan alerts for when a tag is scanned, even if no message is
            sent.
          </p>
        </Section>

        <Section
          id="manage"
          title="Manage your tags"
          shot={{
            src: "/guide/manage.webp",
            alt: "A tag card in lost mode with its menu open: view, edit, preview, download, reassign, disable and delete.",
          }}
        >
          <p>Open an item&apos;s menu (the ⋮ button) to:</p>
          <ul className={listClass}>
            <li>
              <strong>Reassign tag:</strong> move the sticker to another item.
              Past chats stay with the old item.
            </li>
            <li>
              <strong>Disable tag:</strong> stop the sticker from working, for
              example if it&apos;s damaged. You can re-enable it later.
            </li>
            <li>
              <strong>Delete item:</strong> remove the item, its photo, its tags
              and their chats. This can&apos;t be undone.
            </li>
          </ul>
          <p>
            You can have up to {MAX_ACTIVE_TAGS} active tags at once. Disable one
            you no longer use to free up a slot.
          </p>
        </Section>
      </main>
    </div>
  );
}
