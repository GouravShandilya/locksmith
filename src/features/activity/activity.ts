import type { ActivityAction } from "@/types/domain";
import type { Tone } from "@/components/ui/Badge";

export const activityMeta: Record<ActivityAction, { label: string; tone: Tone }> = {
  opened: { label: "Opened", tone: "success" },
  locked: { label: "Locked", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
  code_generated: { label: "Code created", tone: "accent" },
  subscribed: { label: "Subscribed", tone: "warning" },
};
