import { Suspense } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getProfile } from "@/lib/profile/data";
import { tags, FREE_TAG_LIMIT } from "@/lib/demo-data";
import { SettingSwitch, ToastButton } from "@/components/dashboard-actions";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import { ProfileCard } from "@/components/profile/profile-card";
import { SignOutDialog } from "@/components/profile/sign-out-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
        {/* Mirrors ProfileCard: horizontal avatar header, name field, email row, CardFooter. */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="relative shrink-0">
            <Skeleton className="size-20 rounded-full" />
            <Skeleton className="absolute -right-1 -bottom-1 size-9 rounded-full border-2 border-card" />
          </div>
          <div className="flex flex-col items-center gap-1.5 sm:items-start">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-60 max-w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-4 w-52" />
        </div>
        <div className="flex flex-col gap-2 border-t pt-5">
          <Skeleton className="h-4 w-12" />
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-9 w-20" />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-12 w-24" />
      </CardFooter>
    </Card>
  );
}

export default function SettingsPage() {
  const active = tags.filter((t) => t.status === "active").length;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h1">Settings</h1>
        <p className="text-body text-muted-foreground">
          Manage your profile, alerts, and privacy.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Suspense fallback={<ProfileCardSkeleton />}>
            <ProfileSection />
          </Suspense>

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
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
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
              <CardTitle>Your data</CardTitle>
              <CardDescription>You own your data under the Data Privacy Act (RA 10173).</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary" className="w-full sm:w-fit">
                <a href="/api/account/export" download>
                  <Download aria-hidden="true" strokeWidth={1.75} />
                  Export my data
                </a>
              </Button>
            </CardContent>
          </Card>

          <SignOutDialog
            triggerVariant="secondary"
            triggerClassName="w-full justify-center lg:hidden"
          />

          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive">Danger zone</CardTitle>
              <CardDescription>
                Permanently delete your account, tags, items, and chats.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DeleteAccountDialog />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
