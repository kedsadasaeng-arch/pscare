import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatFileSize } from "@/lib/media/constants";
import type { MediaStats } from "@/lib/media/types";

type MediaStatsCardsProps = {
  stats: MediaStats;
};

const items = [
  { key: "total", label: "ทั้งหมด", field: "total" as const },
  { key: "images", label: "รูปภาพ", field: "images" as const },
  { key: "videos", label: "วิดีโอ", field: "videos" as const },
];

export function MediaStatsCards({ stats }: MediaStatsCardsProps) {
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
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium">ขนาดรวม</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{formatFileSize(stats.totalSize)}</p>
        </CardContent>
      </Card>
    </div>
  );
}
