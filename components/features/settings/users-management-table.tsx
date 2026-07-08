"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { roleLabels } from "@/lib/auth/rbac";
import { updateUserAdminAction } from "@/lib/settings/actions";
import type { Profile } from "@/types/database";
import type { UserRole } from "@/types";

type UsersManagementTableProps = {
  profiles: Profile[];
  currentUserId: string;
};

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: "super_admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
];

export function UsersManagementTable({ profiles, currentUserId }: UsersManagementTableProps) {
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return profiles;

    return profiles.filter((p) => {
      const hay = [p.email, p.full_name ?? "", p.role].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [profiles, query]);

  const handleUpdate = (profileId: string, patch: { role?: UserRole; is_active?: boolean }) => {
    startTransition(async () => {
      const result = await updateUserAdminAction({ profileId, ...patch });
      if (result.success) {
        toast.success("อัปเดตผู้ใช้แล้ว");
        return;
      }
      toast.error(result.error ?? "อัปเดตไม่สำเร็จ");
    });
  };

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <CardTitle>Users</CardTitle>
          <CardDescription>จัดการผู้ใช้และ Role (เฉพาะ Super Admin)</CardDescription>
        </div>
        <div className="w-full sm:w-80">
          <Label htmlFor="users-search" className="sr-only">
            Search users
          </Label>
          <Input
            id="users-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาอีเมล / ชื่อ / role…"
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>อีเมล</TableHead>
              <TableHead>ชื่อ</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-right">บันทึก</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground">
                  ไม่พบผู้ใช้
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((profile) => {
                const isSelf = profile.id === currentUserId;
                return (
                  <TableRow key={profile.id}>
                    <TableCell className="font-medium">{profile.email}</TableCell>
                    <TableCell className="max-w-[240px] truncate">
                      {profile.full_name || "—"}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={profile.role}
                        onValueChange={(value) =>
                          handleUpdate(profile.id, { role: value as UserRole })
                        }
                        disabled={isPending || isSelf}
                      >
                        <SelectTrigger className="w-44">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roleOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isSelf ? (
                        <p className="text-muted-foreground mt-1 text-xs">
                          ไม่อนุญาตให้เปลี่ยน role ของตัวเอง
                        </p>
                      ) : (
                        <p className="text-muted-foreground mt-1 text-xs">
                          ปัจจุบัน: {roleLabels[profile.role]}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={profile.is_active}
                        onCheckedChange={(checked) => handleUpdate(profile.id, { is_active: checked })}
                        disabled={isPending || isSelf}
                      />
                      {isSelf ? (
                        <p className="text-muted-foreground mt-1 text-xs">
                          ไม่อนุญาตให้ปิดใช้งานตัวเอง
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button type="button" variant="outline" size="sm" disabled>
                        Auto-save
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

