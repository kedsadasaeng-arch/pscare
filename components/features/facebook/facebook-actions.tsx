"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Link2, RefreshCw, Unlink } from "lucide-react";
import { toast } from "sonner";

import { withBasePath } from "@/lib/app-url";
import {
  disconnectFacebookAction,
  syncFacebookPagesAction,
} from "@/lib/facebook/actions";
import { Button } from "@/components/ui/button";

type FacebookActionsProps = {
  connected: boolean;
};

export function FacebookActions({ connected }: FacebookActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSync = () => {
    startTransition(async () => {
      const result = await syncFacebookPagesAction();

      if (result.success) {
        toast.success(`Sync สำเร็จ — พบ ${result.syncedCount} เพจ`);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "Sync ไม่สำเร็จ");
    });
  };

  const handleDisconnect = () => {
    startTransition(async () => {
      const result = await disconnectFacebookAction();

      if (result.success) {
        toast.success("ยกเลิกการเชื่อม Facebook แล้ว");
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ยกเลิกการเชื่อมไม่สำเร็จ");
    });
  };

  if (!connected) {
    return (
      <Button
        nativeButton={false}
        render={<a href={withBasePath("/api/facebook/connect")} />}
      >
        <Link2 />
        Connect Facebook
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={handleSync} disabled={isPending}>
        <RefreshCw className={isPending ? "animate-spin" : ""} />
        Sync / Refresh Token
      </Button>
      <Button variant="destructive" onClick={handleDisconnect} disabled={isPending}>
        <Unlink />
        Disconnect
      </Button>
    </div>
  );
}
