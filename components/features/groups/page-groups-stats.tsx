import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PageGroupWithPages } from "@/lib/groups/types";

type PageGroupsStatsProps = {
  groups: PageGroupWithPages[];
};

export function PageGroupsStats({ groups }: PageGroupsStatsProps) {
  const activeGroups = groups.filter((group) => group.is_active).length;
  const totalPages = groups.reduce((sum, group) => sum + group.page_count, 0);

  const items = [
    { label: "กลุ่มทั้งหมด", value: groups.length },
    { label: "เปิดใช้งาน", value: activeGroups },
    { label: "เพจในกลุ่ม", value: totalPages },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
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
