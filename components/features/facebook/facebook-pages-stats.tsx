import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FacebookPagesStats } from "@/lib/facebook/page-utils";

type FacebookPagesStatsProps = {
  stats: FacebookPagesStats;
};

const items = [
  { key: "total", label: "ทั้งหมด", field: "total" as const },
  { key: "active", label: "เปิดใช้งาน", field: "active" as const },
  { key: "new", label: "เพจใหม่", field: "newCount" as const },
  { key: "token", label: "Token ปกติ", field: "tokenActive" as const },
];

export function FacebookPagesStats({ stats }: FacebookPagesStatsProps) {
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
