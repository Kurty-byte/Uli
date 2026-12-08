import { Suspense } from "react";
import type { Metadata } from "next";
import { Download, LogOut, Trash2 } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { getProfile } from "@/lib/profile/data";
import { tags, FREE_TAG_LIMIT } from "@/lib/demo-data";
import { SettingSwitch, ToastButton } from "@/components/dashboard-actions";
import { ProfileCard } from "@/components/profile/profile-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Settings" };

async function ProfileSection() {
  const profile = await getProfile();
  return <ProfileCard profile={profile} />;
}

function ProfileCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-4 w-56" />
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-4 w-52" />
        </div>
        <Skeleton className="h-12 w-28" />
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  const active = tags.filter((t) => t.status === "active").length;
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="text-h1">Settings</h1>

      <Suspense fallback={<ProfileCardSkeleton />}>
        <ProfileSection />
      </Suspense>

      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Getting your things back is always free.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-small">
              <span className="font-medium">Free</span>
              <span className="text-muted-foreground tabular-nums">{active} of {FREE_TAG_LIMIT} active tags</span>
            </div>
            <Progress value={(active / FREE_TAG_LIMIT) * 100} aria-label="Active tags used" />
          </div>
          <ToastButton variant="secondary" className="w-fit" message="Uli Plus is coming soon.">
            See Uli Plus
          </ToastButton>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Alerts</CardTitle>
          <CardDescription>How we tell you a tag was scanned or a finder wrote.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          <SettingSwitch label="Email alerts" hint="One email for each finder message." defaultOn />
          <SettingSwitch label="Scan alerts" hint="Know when a tag is scanned, even with no message." defaultOn />
          <SettingSwitch label="Push notifications" hint="Install Uli on your phone to get these." defaultOn={false} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>You own your data under the Data Privacy Act (RA 10173).</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="secondary">
            <a href="/api/account/export" download>
              <Download aria-hidden="true" strokeWidth={1.75} />
              Export my data
            </a>
          </Button>
          <ToastButton variant="destructive" message="Account deletion is disabled in the demo.">
            <Trash2 aria-hidden="true" strokeWidth={1.75} />
            Delete my account
          </ToastButton>
        </CardContent>
      </Card>

      <form action={signOut}>
        <Button type="submit" variant="ghost" className="w-full justify-start sm:w-fit">
          <LogOut aria-hidden="true" strokeWidth={1.75} />
          Sign out
        </Button>
      </form>
    </div>
  );
}
