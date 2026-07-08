import { cn } from "@/lib/utils";

type GroupColorBadgeProps = {
  name: string;
  color: string;
  className?: string;
};

export function GroupColorBadge({ name, color, className }: GroupColorBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        className,
      )}
      style={{
        borderColor: `${color}40`,
        backgroundColor: `${color}14`,
        color,
      }}
    >
      <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}
