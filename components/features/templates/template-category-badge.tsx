import { Badge } from "@/components/ui/badge";
import { getCategoryLabel } from "@/lib/templates/constants";
import type { TemplateCategory } from "@/lib/templates/types";
import { cn } from "@/lib/utils";

const categoryClassName: Record<TemplateCategory, string> = {
  general: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  nursing: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  elderly: "bg-green-500/10 text-green-700 dark:text-green-400",
  health: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  promotion: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
};

type TemplateCategoryBadgeProps = {
  category: TemplateCategory;
  className?: string;
};

export function TemplateCategoryBadge({ category, className }: TemplateCategoryBadgeProps) {
  return (
    <Badge variant="outline" className={cn("border-transparent", categoryClassName[category], className)}>
      {getCategoryLabel(category)}
    </Badge>
  );
}
