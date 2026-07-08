import { Badge } from "@/components/ui/badge";
import { getTokenStatusLabel } from "@/lib/facebook/page-utils";
import type { TokenStatus } from "@/types";
import { cn } from "@/lib/utils";

const statusClassName: Record<TokenStatus, string> = {
  active: "bg-green-500/10 text-green-700 dark:text-green-400",
  expired: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  invalid: "bg-destructive/10 text-destructive",
};

type TokenStatusBadgeProps = {
  status: TokenStatus;
};

export function TokenStatusBadge({ status }: TokenStatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn("border-transparent", statusClassName[status])}>
      {getTokenStatusLabel(status)}
    </Badge>
  );
}
