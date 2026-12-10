"use client";

// shortcut: Finish fakes the request; wire to POST /api/tags/:code/claim later.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Camera, Gift } from "lucide-react";
import { useTopLoading } from "@/lib/top-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

export function ClaimForm({ code }: { code: string }) {
  const router = useRouter();
  const [step, setStep] = useState<3 | 4>(3);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  useTopLoading(busy);

  function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (step === 3) return setStep(4);
    setBusy(true);
    setTimeout(() => {
      toast.success(`${name} is covered.`, { description: `Tag ${code} is now active.` });
      router.push("/dashboard");
    }, 700);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-small font-medium text-muted-foreground">Step {step} of 4</p>
        <Progress value={step * 25} aria-label={`Step ${step} of 4`} />
      </div>

      {/* Both steps stay mounted so typed values survive Back. */}
      <div hidden={step !== 3} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-h1">What is this tag for?</h1>
          <p className="text-muted-foreground">Finders see this name, so make it easy to recognize.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="name" className="text-label">Item name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required={step === 3} maxLength={80} placeholder="Black Jansport backpack" />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-label">Photo (optional)</span>
          <Button type="button" variant="secondary" className="w-fit" onClick={() => toast.info("Photo upload is coming soon.")}>
            <Camera aria-hidden="true" strokeWidth={1.75} />
            Add a photo
          </Button>
          <p className="text-small text-muted-foreground">We remove location data from every photo.</p>
        </div>
        <Button type="submit" className="w-full">Next</Button>
      </div>

      <div hidden={step !== 4} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-h1">Add a note for the finder</h1>
          <p className="text-muted-foreground">Both are optional. Don’t add your name or number.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="ownerMessage" className="text-label">Message to the finder</Label>
          <Textarea id="ownerMessage" maxLength={280} placeholder="My school ID is inside. Thank you!" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="rewardNote" className="flex items-center gap-2 text-label">
            <Gift aria-hidden="true" strokeWidth={1.75} className="size-5 text-reward-foreground" />
            Reward note
          </Label>
          <Input id="rewardNote" maxLength={60} placeholder="₱300" />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button type="button" variant="ghost" onClick={() => setStep(3)}>
            <ArrowLeft aria-hidden="true" strokeWidth={1.75} />
            Back
          </Button>
          <Button type="submit" className="flex-1" disabled={busy}>
            {busy ? "Finishing…" : "Finish"}
          </Button>
        </div>
      </div>
    </form>
  );
}
