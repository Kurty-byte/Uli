import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle, MailCheck } from "lucide-react";
import { verifyCode } from "@/lib/auth/actions";
import { safeNext } from "@/lib/safe-next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

      <form action={verifyCode} className="flex flex-col gap-4">
        <Suspense fallback={<CodeFieldsFallback />}>
          <CodeFields searchParams={searchParams} />
        </Suspense>
        <Button type="submit" className="w-full">Sign in</Button>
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
      We sent a sign-in link and code to{" "}
      <span className="font-medium text-foreground break-all">
        {typeof email === "string" && email ? email : "your email"}
      </span>.
      It works once and expires in one hour.
    </p>
  );
}

function CodeFieldsFallback() {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="code" className="text-label">6-digit code</Label>
      <Input
        id="code"
        name="token"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        placeholder="123456"
        required
      />
    </div>
  );
}

async function CodeFields({ searchParams }: { searchParams: Search }) {
  const { email, next, error } = await searchParams;
  const invalid = error === "code";

  return (
    <>
      <input type="hidden" name="email" value={typeof email === "string" ? email : ""} />
      <input type="hidden" name="next" value={safeNext(next)} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="code" className="text-label">6-digit code</Label>
        <Input
          id="code"
          name="token"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="123456"
          required
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "code-error" : undefined}
        />
        {invalid && (
          <p id="code-error" role="alert" className="flex items-center gap-1.5 text-small text-destructive">
            <AlertCircle aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
            That code didn&apos;t work. Check the email and try again.
          </p>
        )}
      </div>
    </>
  );
}
