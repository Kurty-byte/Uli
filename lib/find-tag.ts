"use server";

import { redirect } from "next/navigation";
import { normalizeTagCode } from "@/lib/tag-code";

// Same destination as scanning the QR; unknown codes land on the 404 page.
export async function findTag(formData: FormData) {
  const code = normalizeTagCode(formData.get("code"));
  redirect(code ? `/t/${code}` : "/#for-finders");
}
