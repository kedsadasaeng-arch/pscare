import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { roleLabels } from "@/lib/auth/rbac";
import { requireAuth } from "@/lib/auth/session";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PostStatusBadge } from "@/components/features/posts/post-status-badge";
import { formatFileSize } from "@/lib/media/constants";
import { contentGroupExamples } from "@/lib/config/navigation";
import { getDashboardOverview } from "@/lib/services/dashboard.service";

function formatDateTime(value: string | null) {
  if (!value) return "—";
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

export default async function DashboardPage() {
  const session = await requireAuth();
  const overview = await getDashboardOverview(session.userId);
  const { stats, upcomingScheduled, recentFailures } = overview;

  return (
    <>
      <DashboardHeader
        title="Dashboard"
        description={`สวัสดี ${session.profile.full_name || session.profile.email}`}
      />

      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>บัญชีของคุณ</CardTitle>
            <CardDescription>Authentication พร้อมใช้งานแล้ว</CardDescription>
          </CardHeader>
          <CardContent className="text-sm">
            <p>
              <span className="text-muted-foreground">อีเมล:</span> {session.profile.email}
            </p>
            <p>
              <span className="text-muted-foreground">บทบาท:</span>{" "}
              {roleLabels[session.profile.role]}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Facebook Pages</CardDescription>
              <CardTitle className="text-3xl">{stats.pagesTotal}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">Active {stats.pagesActive}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Page Groups</CardDescription>
              <CardTitle className="text-3xl">{stats.groupsTotal}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">จัดกลุ่มเพจตามคอนเทนต์</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Posts</CardDescription>
              <CardTitle className="text-3xl">{stats.postsByStatus.draft + stats.postsByStatus.scheduled + stats.postsByStatus.publishing + stats.postsByStatus.published + stats.postsByStatus.failed + stats.postsByStatus.cancelled}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">
                Draft {stats.postsByStatus.draft} • Scheduled {stats.postsByStatus.scheduled}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Queue / Scheduler</CardDescription>
              <CardTitle className="text-3xl">{stats.scheduledDueSoon}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">ถึงเวลาภายใน 30 นาที • Retry {stats.queueRetrying}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Templates</CardDescription>
              <CardTitle className="text-3xl">{stats.templatesTotal}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">Active {stats.templatesActive}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Media Library</CardDescription>
              <CardTitle className="text-3xl">{stats.mediaTotal}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">รวม {formatFileSize(stats.mediaSizeTotal)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Publishing</CardDescription>
              <CardTitle className="text-3xl">{stats.postsByStatus.publishing}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-xs">กำลังประมวลผลในคิว</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>กำลังจะโพสต์ (Scheduled)</CardTitle>
              <CardDescription>รายการที่ใกล้ถึงเวลาโพสต์</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>หัวข้อ</TableHead>
                    <TableHead>เวลา</TableHead>
                    <TableHead>สถานะ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {upcomingScheduled.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-muted-foreground">
                        ไม่มีโพสต์ที่ตั้งเวลาไว้
                      </TableCell>
                    </TableRow>
                  ) : (
                    upcomingScheduled.map((post) => (
                      <TableRow key={post.id}>
                        <TableCell className="max-w-[260px] truncate">{post.title}</TableCell>
                        <TableCell>{formatDateTime(post.publish_at)}</TableCell>
                        <TableCell>
                          <PostStatusBadge status={post.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ล้มเหลวล่าสุด</CardTitle>
              <CardDescription>ตรวจสอบเพื่อแก้ไขก่อนโพสต์ใหม่</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>หัวข้อ</TableHead>
                    <TableHead>อัปเดต</TableHead>
                    <TableHead>สถานะ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentFailures.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-muted-foreground">
                        ยังไม่มีรายการล้มเหลว
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentFailures.map((post) => (
                      <TableRow key={post.id}>
                        <TableCell className="max-w-[260px] truncate">{post.title}</TableCell>
                        <TableCell>{formatDateTime(post.updated_at)}</TableCell>
                        <TableCell>
                          <PostStatusBadge status={post.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>โครงสร้างธุรกิจ</CardTitle>
              <CardDescription>1 Facebook Account → หลายเพจ → หลายกลุ่มคอนเทนต์</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>Facebook Account เดียว สร้างและดูแล ~30 เพจ</p>
              <ul className="text-muted-foreground list-disc space-y-1 pl-5">
                {contentGroupExamples.map((group) => (
                  <li key={group.name}>
                    <span className="text-foreground font-medium">{group.name}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ระบบพร้อมใช้งาน</CardTitle>
              <CardDescription>Scheduler + Queue + Templates + Media Library</CardDescription>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-sm">
              <p>ตั้งเวลาโพสต์ → Scheduler claim → Queue โพสต์ทีละเพจพร้อม Retry</p>
              <p>เลือกเทมเพลต และเลือกสื่อจากคลังได้</p>
              <p className="text-xs">อัปเดตล่าสุด: {formatDateTime(stats.updatedAt)}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
