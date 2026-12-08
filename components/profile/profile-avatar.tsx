import { User } from "lucide-react";
import { cn } from "@/lib/utils";

type ProfileAvatarProps = {
  avatarUrl: string | null;
  sizeClass?: string;
  iconClass?: string;
};

/**
 * Circular profile avatar with a neutral User icon fallback on muted.
 */
export function ProfileAvatar({
  avatarUrl,
  sizeClass = "size-8",
  iconClass = "size-4",
}: ProfileAvatarProps) {
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt=""
        className={cn(sizeClass, "shrink-0 rounded-full object-cover")}
      />
    );
  }

  return (
    <span
      className={cn(
        sizeClass,
        "flex shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground",
      )}
    >
      <User className={iconClass} aria-hidden="true" strokeWidth={1.75} />
    </span>
  );
}
