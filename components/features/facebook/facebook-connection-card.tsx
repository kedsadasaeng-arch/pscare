import { FacebookActions } from "@/components/features/facebook/facebook-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isTokenExpiringSoon } from "@/lib/services/facebook.service";
import type { FacebookConnectionRecord } from "@/lib/facebook/types";

type FacebookConnectionCardProps = {
  connection: FacebookConnectionRecord | null;
};

export function FacebookConnectionCard({ connection }: FacebookConnectionCardProps) {
  const expiringSoon = connection
    ? isTokenExpiringSoon(connection.token_expires_at)
    : false;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Facebook Connection</CardTitle>
          <CardDescription>
            Connect ครั้งเดียว ดึงทุกเพจที่แอดมินมีสิทธิ์จาก Facebook Account เดียว
          </CardDescription>
        </div>
        <FacebookActions connected={Boolean(connection)} />
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {connection ? (
          <>
            <div className="grid gap-2 sm:grid-cols-2">
              <p>
                <span className="text-muted-foreground">Facebook User:</span>{" "}
                {connection.facebook_user_name ?? connection.facebook_user_id}
              </p>
              <p>
                <span className="text-muted-foreground">Token Status:</span>{" "}
                <span className="font-medium">{connection.token_status}</span>
              </p>
              <p>
                <span className="text-muted-foreground">เชื่อมเมื่อ:</span>{" "}
                {new Date(connection.connected_at).toLocaleString("th-TH")}
              </p>
              <p>
                <span className="text-muted-foreground">หมดอายุ:</span>{" "}
                {connection.token_expires_at
                  ? new Date(connection.token_expires_at).toLocaleString("th-TH")
                  : "ไม่มีวันหมดอายุ (Page Token)"}
              </p>
            </div>
            {expiringSoon ? (
              <p className="text-amber-600 dark:text-amber-400">
                User Token ใกล้หมดอายุ — แนะนำกด Reconnect หรือ Sync Pages
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-muted-foreground">
            ยังไม่ได้เชื่อม Facebook กด Connect เพื่อเริ่มดึงรายการเพจ
          </p>
        )}
      </CardContent>
    </Card>
  );
}
