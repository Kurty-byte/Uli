import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle, MailCheck } from "lucide-react";
import { verifyCode } from "@/lib/auth/actions";
import { safeNext } from "@/lib/safe-next";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Check your email" };

type Search = PageProps<"/check-email">["searchParams"];

export default function Page({ searchParams }: PageProps<"/check-email">) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm sm:p-8 dark:shadow-none">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
        <MailCheck aria-hidden="true" strokeWidth={1.75} className="size-6" />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-h1 font-semibold tracking-tight">
          Check your email
        </h1>
        <Suspense fallback={<p className="text-muted-foreground">We sent you a sign-in link.</p>}>
          <SentTo searchParams={searchParams} />
        </Suspense>
      </div>

      <form action={verifyCode} className="flex flex-col gap-4">
        <Suspense fallback={<CodeFieldsFallback />}>
          <CodeFields searchParams={searchParams} />
        </Suspense>
        <SubmitButton className="w-full" pendingLabel="Signing in…">Sign in</SubmitButton>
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

const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const;

function CodeOtpInput({
  invalid,
  describedBy,
}: {
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <InputOTP
      id="code"
      name="token"
      maxLength={6}
      minLength={6}
      pattern="^\d+$"
      inputMode="numeric"
      autoComplete="one-time-code"
      required
      containerClassName="w-full"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
    >
      <InputOTPGroup className="w-full">
        {OTP_SLOTS.map((index) => (
          <InputOTPSlot key={index} index={index} className="flex-1" />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}

function CodeFieldsFallback() {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="code" className="text-label">6-digit code</Label>
      <CodeOtpInput />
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
        <CodeOtpInput
          invalid={invalid}
          describedBy={invalid ? "code-error" : undefined}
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
