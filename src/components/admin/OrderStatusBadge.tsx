import { Badge } from "@/components/ui/Card";
import type { OrderStatus } from "@/types/database";

const DEFAULT_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; tone: "gold" | "amber" | "beige" | "error" | "muted" | "primary" }
> = {
  draft: { label: "Draft", tone: "muted" },
  confirmed: { label: "Confirmed", tone: "primary" },
  in_progress: { label: "In Progress", tone: "gold" },
  ready: { label: "Ready for Trial", tone: "amber" },
  delivered: { label: "Delivered", tone: "beige" },
  cancelled: { label: "Cancelled", tone: "error" },
};

export function OrderStatusBadge({
  status,
  customLabels,
}: {
  status: string;
  customLabels?: Partial<Record<OrderStatus, string>>;
}) {
  const key = (status in DEFAULT_STATUS_CONFIG ? status : "draft") as OrderStatus;
  const cfg = DEFAULT_STATUS_CONFIG[key];
  const label = customLabels?.[key] ?? cfg.label;
  return <Badge tone={cfg.tone}>{label}</Badge>;
}
