import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { signIn } from "@/lib/auth";
import { safeNext } from "@/lib/session";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Check your email" };

type Search = PageProps<"/check-email">["searchParams"];

export default function Page({ searchParams }: PageProps<"/check-email">) {
  return (
    <div className="flex flex-col gap-6">
      <MailCheck aria-hidden="true" strokeWidth={1.75} className="size-10 text-primary" />
      <div className="flex flex-col gap-2">
        <h1 className="text-h1">Check your email</h1>
        <Suspense fallback={<p className="text-muted-foreground">We sent you a sign-in link.</p>}>
          <SentTo searchParams={searchParams} />
        </Suspense>
      </div>

      <form action={signIn} className="flex flex-col gap-3 rounded-md border border-dashed border-input p-4">
        <p className="text-small text-muted-foreground">
          Demo mode: no email is sent. Use this button in place of the link.
        </p>
        <Suspense fallback={null}>
          <NextField searchParams={searchParams} />
        </Suspense>
        <Button type="submit" className="w-full">Open the sign-in link</Button>
      </form>

      <p className="text-small text-muted-foreground">
        Wrong email?{" "}
        <Link href="/sign-in" className="font-medium text-primary underline-offset-4 hover:underline">
          Try again
        </Link>
      </p>
    </div>
  );
}

async function SentTo({ searchParams }: { searchParams: Search }) {
  const { email } = await searchParams;
  return (
    <p className="text-muted-foreground">
      We sent a sign-in link to <span className="font-medium text-foreground break-all">{String(email ?? "your email")}</span>.
      It works once and expires in one hour.
    </p>
  );
}

async function NextField({ searchParams }: { searchParams: Search }) {
  const { next } = await searchParams;
  return <input type="hidden" name="next" value={safeNext(next)} />;
}
