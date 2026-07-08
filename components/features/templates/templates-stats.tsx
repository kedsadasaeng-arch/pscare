import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TemplatesStats } from "@/lib/templates/types";

type TemplatesStatsCardsProps = {
  stats: TemplatesStats;
};

export function TemplatesStatsCards({ stats }: TemplatesStatsCardsProps) {
  const items = [
    { label: "ทั้งหมด", value: stats.total },
    { label: "เปิดใช้งาน", value: stats.active },
    { label: "เฝ้าไข้", value: stats.byCategory.nursing },
    { label: "โปรโมชั่น", value: stats.byCategory.promotion },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
