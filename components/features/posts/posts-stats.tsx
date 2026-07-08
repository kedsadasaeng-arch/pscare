import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PostsStats } from "@/lib/posts/types";

type PostsStatsCardsProps = {
  stats: PostsStats;
};

const items = [
  { key: "total", label: "ทั้งหมด", field: "total" as const },
  { key: "draft", label: "Draft", field: "draft" as const },
  { key: "scheduled", label: "Scheduled", field: "scheduled" as const },
  { key: "published", label: "Published", field: "published" as const },
];

export function PostsStatsCards({ stats }: PostsStatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.key}>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{stats[item.field]}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
