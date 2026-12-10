import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle, Mail, ShieldCheck } from "lucide-react";
import { sendSignInEmail, signInWithGoogle } from "@/lib/auth/actions";
import { safeNext } from "@/lib/safe-next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";

type Search = PageProps<"/sign-in">["searchParams"];

const COPY = {
  "sign-in": {
    title: "Sign in to Uli",
    lead: "We'll email you a link. No password to remember.",
    switchText: "New to Uli?",
    switchLabel: "Create an account",
    switchHref: "/sign-up",
  },
  "sign-up": {
    title: "Get your free tags",
    lead: "Make an account to print tags and get messages from finders.",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/sign-in",
  },
} as const;

export function AuthForm({ mode, searchParams }: { mode: keyof typeof COPY; searchParams: Search }) {
  const copy = COPY[mode];
  return (
    <div className="flex flex-col gap-8">
      <Suspense fallback={null}>
        <ClaimStep searchParams={searchParams} />
      </Suspense>
      <div className="flex flex-col gap-2">
        <h1 className="text-h1">{copy.title}</h1>
        <p className="text-muted-foreground">{copy.lead}</p>
      </div>

      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <form action={signInWithGoogle}>
        <Suspense fallback={null}>
          <NextField searchParams={searchParams} />
        </Suspense>
        <SubmitButton variant="secondary" className="w-full" pendingLabel="Redirecting…">
          <GoogleIcon />
          Continue with Google
        </SubmitButton>
      </form>

      <div className="flex items-center gap-3 text-small text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <form action={sendSignInEmail} className="flex flex-col gap-4">
        <Suspense fallback={null}>
          <NextField searchParams={searchParams} />
        </Suspense>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-label">Email</Label>
          <Suspense fallback={<Input id="email" name="email" type="email" autoComplete="email" required />}>
            <EmailField searchParams={searchParams} />
          </Suspense>
        </div>
        {mode === "sign-up" && (
          <label className="flex min-h-11 items-start gap-3 text-small text-muted-foreground">
            <input type="checkbox" name="consent" required className="mt-0.5 size-5 accent-primary" />
            <span>
              I agree to the <Link href="/#privacy" className="text-primary underline underline-offset-4">privacy notice</Link>.
              Uli stores my email to send me finder alerts, following the Data Privacy Act (RA 10173).
            </span>
          </label>
        )}
        <SubmitButton className="w-full" pendingLabel="Sending…">
          <Mail aria-hidden="true" strokeWidth={1.75} />
          Email me a sign-in link
        </SubmitButton>
      </form>

      <p className="flex items-start gap-2 rounded-md bg-accent p-4 text-small text-accent-foreground">
        <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
        Finders never see your email or name.
      </p>

      <p className="text-center text-small text-muted-foreground">
        {copy.switchText}{" "}
        <Link href={copy.switchHref} className="font-medium text-primary underline-offset-4 hover:underline">
          {copy.switchLabel}
        </Link>
      </p>
    </div>
  );
}

async function NextField({ searchParams }: { searchParams: Search }) {
  const { next } = await searchParams;
  return <input type="hidden" name="next" value={safeNext(next)} />;
}

async function EmailField({ searchParams }: { searchParams: Search }) {
  const { error } = await searchParams;
  const invalid = error === "email";
  return (
    <>
      <Input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        required
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? "email-error" : undefined}
      />
      {invalid && (
        <p id="email-error" role="alert" className="flex items-center gap-1.5 text-small text-destructive">
          <AlertCircle aria-hidden="true" strokeWidth={1.75} className="size-4" />
          Enter an email address like you@example.com.
        </p>
      )}
    </>
  );
}

async function FormError({ searchParams }: { searchParams: Search }) {
  const { error } = await searchParams;
  const message =
    error === "send"
      ? "We couldn't send the email. Wait a minute and try again."
      : error === "link"
        ? "That link expired or was already used. Send a new one."
        : null;
  if (!message) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-small text-destructive"
    >
      <AlertCircle aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

async function ClaimStep({ searchParams }: { searchParams: Search }) {
  const { next } = await searchParams;
  if (!safeNext(next).startsWith("/claim/")) return null;
  return <p className="text-small font-medium text-muted-foreground">Step 2 of 4 · Sign in to claim your tag</p>;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  );
}
