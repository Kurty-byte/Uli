import {
  AlertCircle,
  CircleCheck,
  CircleSlash,
  Clock,
  ScanLine,
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS = {
  active: { icon: Tag, label: "Active" },
  lost: { icon: AlertCircle, label: "Lost" },
  returned: { icon: CircleCheck, label: "Returned" },
  unclaimed: { icon: ScanLine, label: "Unclaimed" },
  expired: { icon: Clock, label: "Expired" },
  disabled: { icon: CircleSlash, label: "Disabled" },
} as const;

export type Status = keyof typeof STATUS;

export function StatusBadge({ status }: { status: Status }) {
  const { icon: Icon, label } = STATUS[status];
  return (
    <Badge variant={status}>
      {status === "lost" && (
        <span aria-hidden="true" className="relative flex size-2">
          <span className="animate-lost-pulse absolute inline-flex size-full rounded-full bg-lost-foreground/45" />
          <span className="relative inline-flex size-2 rounded-full bg-lost-foreground" />
        </span>
      )}
      <Icon aria-hidden="true" strokeWidth={1.75} />
      {label}
    </Badge>
  );
}
