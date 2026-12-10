import Link from "next/link";
import { getProfile } from "@/lib/profile/data";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { cn } from "@/lib/utils";

/**
 * Compact user chip showing the 32px avatar (or neutral User icon) and display name.
 */
export async function UserChip({ className }: { className?: string }) {
  const profile = await getProfile();
  const label = profile.displayName ?? "Your account";

  return (
    <Link
      href="/dashboard/settings"
      className={cn(
        "flex min-h-11 min-w-0 items-center gap-2.5 rounded-md px-2 py-1.5 text-small font-medium text-foreground transition-colors hover:bg-muted",
        className,
      )}
    >
      <ProfileAvatar avatarUrl={profile.avatarUrl} />
      <span className="truncate">{label}</span>
    </Link>
  );
}
