import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type ConnectionAlertsProps = {
  connected?: string;
  pages?: string;
  name?: string;
  error?: string;
};

export function ConnectionAlerts({ connected, pages, name, error }: ConnectionAlertsProps) {
  if (!connected && !error) {
    return null;
  }

  if (error) {
    return (
      <Card className="border-destructive/40 bg-destructive/5">
        <CardContent className="flex items-start gap-3 pt-6">
          <AlertTriangle className="text-destructive mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium">เชื่อม Facebook ไม่สำเร็จ</p>
            <p className="text-muted-foreground text-sm">{decodeURIComponent(error)}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (connected) {
    return (
      <Card className="border-green-500/40 bg-green-500/5">
        <CardContent className="flex items-start gap-3 pt-6">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600 dark:text-green-400" />
          <div>
            <p className="font-medium">เชื่อม Facebook สำเร็จ</p>
            <p className="text-muted-foreground text-sm">
              {name ? `${decodeURIComponent(name)} — ` : ""}
              ดึงเพจได้ {pages ?? "0"} เพจ
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}
