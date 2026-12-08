import { AlertCircle, CircleCheck, CircleSlash, ScanLine, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS = {
  active: { icon: Tag, label: "Active" },
  lost: { icon: AlertCircle, label: "Lost" },
  returned: { icon: CircleCheck, label: "Returned" },
  unclaimed: { icon: ScanLine, label: "Unclaimed" },
  disabled: { icon: CircleSlash, label: "Disabled" },
} as const;

export type Status = keyof typeof STATUS;

export function StatusBadge({ status }: { status: Status }) {
  const { icon: Icon, label } = STATUS[status];
  return (
    <Badge variant={status}>
      <Icon aria-hidden="true" strokeWidth={1.75} />
      {label}
    </Badge>
  );
}
