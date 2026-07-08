"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TokenAlertItem } from "@/lib/services/settings.service";

type TokenAlertsCardProps = {
  items: TokenAlertItem[];
};

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("th-TH", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function badgeFor(status: TokenAlertItem["token_status"], active: boolean) {
  if (!active) return { label: "Inactive", className: "bg-muted text-muted-foreground border-transparent" };
  if (status === "active") return { label: "Active", className: "bg-green-500/10 text-green-700 dark:text-green-400 border-transparent" };
  if (status === "expired") return { label: "Expired", className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-transparent" };
  return { label: "Invalid", className: "bg-destructive/10 text-destructive border-transparent" };
}

export function TokenAlertsCard({ items }: TokenAlertsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Token Alerts</CardTitle>
        <CardDescription>เพจที่ token มีปัญหา หรือถูกปิดใช้งาน</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="text-muted-foreground text-sm">ยังไม่พบปัญหา token</p>
        ) : (
          <div className="space-y-2">
            {items.map((page) => {
              const badge = badgeFor(page.token_status, page.is_active);
              return (
                <div key={page.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {page.picture_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={page.page_name}
                        src={page.picture_url}
                        className="h-8 w-8 rounded-md object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-md bg-muted" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium">{page.page_name}</div>
                      <div className="text-muted-foreground text-xs">
                        อัปเดตล่าสุด {formatDateTime(page.updated_at)}
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className={badge.className}>
                    {badge.label}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

