import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-dot-grid">
      <header className="mx-auto flex w-full max-w-[480px] items-center px-4 pt-4 sm:px-6">
        <Logo />
      </header>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="mx-auto w-full max-w-[480px] px-4 pb-6 text-small text-muted-foreground sm:px-6">
        <Link href="/#privacy" className="underline underline-offset-4 hover:text-foreground">
          Privacy notice
        </Link>
      </footer>
    </div>
  );
}
