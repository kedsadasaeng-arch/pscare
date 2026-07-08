import { Badge } from "@/components/ui/badge";
import { postStatusClassName, postStatusLabels } from "@/lib/posts/utils";
import type { PostStatus } from "@/types";
import { cn } from "@/lib/utils";

type PostStatusBadgeProps = {
  status: PostStatus;
  className?: string;
};

export function PostStatusBadge({ status, className }: PostStatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn("border-transparent", postStatusClassName[status], className)}>
      {postStatusLabels[status]}
    </Badge>
  );
}
