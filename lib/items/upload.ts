"use client";

import { createClient } from "@/lib/supabase/client";
import { toItemPhotoWebp } from "@/lib/items/photo";

/**
 * Convert an image to an EXIF-stripped WebP (<= 800px) and upload it to the
 * owner's folder in the private `item-photos` Storage bucket.
 */
export async function uploadItemPhoto(
  userId: string,
  file: File,
): Promise<string> {
  const blob = await toItemPhotoWebp(file);
  const path = `${userId}/${crypto.randomUUID()}.webp`;
  const supabase = createClient();

  const { error } = await supabase.storage
    .from("item-photos")
    .upload(path, blob, {
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    throw new Error("Couldn't upload your photo. Try again.");
  }

  return path;
}
