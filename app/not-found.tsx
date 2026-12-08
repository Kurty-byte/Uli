import Link from "next/link";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center gap-4 px-4">
      <ScanLine aria-hidden="true" strokeWidth={1.75} className="size-10 text-muted-foreground" />
      <h1 className="text-h1">We couldn’t find that.</h1>
      <p className="text-muted-foreground">
        If you typed a tag code, check it against the sticker. Codes are 10 letters and numbers.
      </p>
      <Button asChild className="w-fit">
        <Link href="/">Go to Uli</Link>
      </Button>
    </main>
  );
}
