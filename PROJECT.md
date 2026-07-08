# Facebook Multi-Page Publisher

> ระบบจัดการและโพสต์ Facebook หลายเพจพร้อมกัน — Production Ready  
> Stack: **Next.js 15 + Supabase + Facebook Graph API**

---

## สถานะโปรเจกต์

| รายการ | สถานะ |
|--------|--------|
| Workspace | `/Applications/XAMPP/xamppfiles/htdocs/socialauto` |
| โค้ด | Phase 8 เสร็จแล้ว |
| Phase ปัจจุบัน | Phase 16 🔄 — Optimization |
| เป้าหมาย | ระบบใช้งานจริง รองรับ ~30 เพจ (ขยายได้ไม่จำกัด) |

---

## ภาพรวม

แอดมินที่ดูแล Facebook หลายเพจ ต้องการเครื่องมือเดียวที่:

- เชื่อม Facebook **ครั้งเดียว** แล้วดึงรายการเพจทั้งหมด
- จัดกลุ่มเพจแบบ dynamic (สร้างกลุ่มใหม่ได้โดยไม่แก้โค้ด)
- สร้างโพสต์ครั้งเดียว ส่งหลายเพจในกลุ่มที่เลือก
- โพสต์ทันที / ตั้งเวลา / Draft / Clone / Duplicate
- รองรับรูปหลายรูปและวิดีโอ
- มี Dashboard, Calendar, Publish Logs, Queue, Retry

---

## Use Case จริง (โครงสร้างธุรกิจ)

```
Facebook Account เดียว (แอดมินหลัก)
        │
        ├── เพจ 1–10   → กลุ่มคอนเทนต์ "เฝ้าไข้"
        ├── เพจ 11–20  → กลุ่มคอนเทนต์ "ศูนย์อุดร"
        └── เพจ 21–30  → กลุ่มคอนเทนต์ "ศูนย์ชัยภูมิ"
```

| ชั้น | ในระบบ | จำนวนปัจจุบัน |
|------|--------|----------------|
| Facebook Account | Connect Facebook **ครั้งเดียว** | 1 account |
| Facebook Pages | ดึงจาก Graph API อัตโนมัติ | ~30 เพจ |
| กลุ่มคอนเทนต์ | **Page Groups** (จัดในระบบเรา) | 3 กลุ่ม (ขยายได้ไม่จำกัด) |

**ตัวอย่างการใช้งาน**

1. Connect Facebook ครั้งเดียว → ได้รายการ 30 เพจ + Page Token ทุกเพจ
2. สร้าง Page Group 3 กลุ่ม → เลือกเพจใส่แต่ละกลุ่ม
3. สร้างโพสต์ → เลือกกลุ่ม "ศูนย์อุดร" → ระบบโพสต์ไปทุกเพจในกลุ่มนั้นอัตโนมัติ

**เพจใหม่ในอนาคต:** สร้างเพจบน Facebook → กด **Sync Pages** → เลือกใส่กลุ่มที่ต้องการ (ไม่ต้องใส่ token มือ)

**สิ่งที่ไม่ต้องทำ**

- ไม่ต้อง Connect Facebook 30 ครั้ง
- ไม่ต้องใส่ token ทีละเพจ
- ไม่ต้องแก้โค้ดเมื่อเพิ่มกลุ่มใหม่ (เช่น ศูนย์ขอนแก่น)

---

## Technology Stack

### Frontend

| เทคโนโลยี | หน้าที่ |
|-----------|---------|
| Next.js 15 (App Router) | Framework หลัก |
| React 19 | UI |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | Component library |
| TanStack Table | ตารางข้อมูล |
| React Hook Form | ฟอร์ม |
| Zod | Validation |
| FullCalendar | ปฏิทิน |
| React Query | Data fetching |
| Lucide Icons | ไอคอน |

### Backend

- Next.js Route Handlers
- Server Actions
- Facebook Graph API

### Infrastructure

| บริการ | หน้าที่ |
|--------|---------|
| Supabase PostgreSQL | Database |
| Supabase Auth | Authentication |
| Supabase Storage | ไฟล์ media |
| Vercel | Deployment |
| Vercel Cron | Scheduler (ทุก 1 นาที) |
| GitHub | Version control |

### Logging

- Supabase Database (`activity_logs`, `publish_logs`)

---

## Business Requirement

### กลุ่มคอนเทนต์หลัก (ตัวอย่าง)

- เฝ้าไข้
- ศูนย์อุดร
- ศูนย์ชัยภูมิ

### ข้อกำหนดสำคัญ

ระบบต้องสร้างกลุ่มใหม่ได้ไม่จำกัด เช่น ศูนย์ขอนแก่น, ศูนย์โคราช, ศูนย์เชียงใหม่ — **โดยไม่ต้องแก้ไขโค้ด**

---

## Workflow หลัก

```
Login
  ↓
Connect Facebook
  ↓
ดึง Facebook Pages
  ↓
สร้าง Page Group
  ↓
สร้างโพสต์ → เลือกกลุ่ม → Upload รูป/วิดีโอ
  ↓
Publish Now หรือ Schedule
  ↓
Scheduler ตรวจสอบทุก 1 นาที
  ↓
โพสต์ไปยังทุกเพจในกลุ่ม (Queue ทีละเพจ)
  ↓
บันทึก Publish Logs → แสดง Success / Failed
```

---

## User Roles (RBAC)

| Role | สิทธิ์ |
|------|--------|
| **Super Admin** | ทุกสิทธิ์ |
| **Admin** | จัดการโพสต์, ตั้งเวลา, Dashboard, Calendar |
| **Editor** | Draft, แก้ไข Draft |

---

## Modules

### 1. Dashboard

**Widgets**

- Total Facebook Pages, Groups, Posts
- Draft, Scheduled, Published, Failed
- Today's Posts, Monthly Posts

**Chart**

- Last 30 Days — Success vs Failed

**อื่นๆ**

- Recent Activity
- Recent Publish Logs

---

### 2. Facebook Pages

| ฟีเจอร์ | รายละเอียด |
|---------|------------|
| Connect Facebook | OAuth flow — เชื่อมครั้งเดียว ดึงทุกเพจที่แอดมินมีสิทธิ์ |
| **Sync Pages** | ดึงเพจใหม่/อัปเดตรายการ (ใช้เมื่อสร้างเพจเพิ่มบน Facebook) |
| Refresh Token | อัปเดต Page Token ทุกเพจจาก `/me/accounts` |
| Disconnect | ยกเลิกการเชื่อม |

**แสดงข้อมูล:** รูปเพจ, ชื่อ, Page ID, Category, Followers, Token Status, Connected Date, กลุ่มที่อยู่

**เพจใหม่หลัง Sync:** แสดงป้าย "เพจใหม่" → ให้เลือกใส่ Page Group

#### หน้าตั้งค่าเพจ (Page Settings)

ใช้สำหรับจัดการเพจ ไม่ใช่ใส่ token มือ (flow หลัก):

| ฟิลด์ | รายละเอียด |
|-------|------------|
| เปิด/ปิดใช้งาน | ไม่โพสต์เพจนี้ชั่วคราว |
| หมายเหตุ | เช่น "ศูนย์ขอนแก่น เปิดใหม่" |
| Default Group | กลุ่มเริ่มต้นเมื่อสร้างโพสต์ |
| Token Status | แสดง `active` / `expired` / `invalid` (read-only) |

**Manual Token (Advanced — Optional):** สำหรับ Super Admin กรณีพิเศษเท่านั้น (เช่น เพจอยู่คนละ Facebook Account) — ไม่ใช่ flow หลัก

---

### 3. Page Groups

- CRUD (สร้าง / แก้ไข / ลบ)
- เลือกหลายเพจในกลุ่ม
- Search, Pagination
- Color Label

---

### 4. Posts

**Actions:** Create, Edit, Delete, Clone, Duplicate, Draft, Publish, Schedule, Search, Filter, Pagination

**ฟิลด์โพสต์**

| ฟิลด์ | รายละเอียด |
|-------|------------|
| Title | หัวข้อ |
| Caption | เนื้อหา |
| Emoji | รองรับ emoji |
| Multiple Images | รูปหลายรูป |
| Video | วิดีโอ |
| Destination | Group หรือ Manual Pages |
| Publish Type | Publish Now / Schedule |
| Publish Date & Time | วันเวลาโพสต์ |
| Status | สถานะ |
| Created By / Updated By | ผู้สร้าง/แก้ไข |

**Destination**

1. เลือก **Group** หรือ
2. เลือก **Manual Pages** (มี Select All)

**Status**

`Draft` → `Scheduled` → `Publishing` → `Published` / `Failed` / `Cancelled`

**Bulk Actions**

- Bulk Delete, Bulk Publish, Bulk Schedule, Bulk Change Group

---

### 5. Calendar

- Monthly / Weekly / Daily View
- Drag & Drop, Resize
- Click เพื่อ Edit
- สีตาม Group

---

### 6. Publish Logs

| คอลัมน์ | รายละเอียด |
|---------|------------|
| Post | โพสต์ที่เกี่ยวข้อง |
| Facebook Page | เพจปลายทาง |
| Status | สำเร็จ/ล้มเหลว |
| Facebook Response | Response จาก API |
| Retry Count | จำนวนครั้งที่ retry |
| Published Time | เวลาโพสต์ |
| Duration | ระยะเวลา |

- Search, Filter, Export CSV

---

### 7. Media Library

- Upload Images / Videos
- Folder, Search, Preview, Reuse, Delete

---

### 8. Content Templates

สร้าง template สำเร็จรูป เช่น:

- วิธีป้องกันแผลกดทับ
- ดูแลผู้สูงอายุ
- เฝ้าไข้
- โปรโมชั่น

เลือก template มาแก้ไขก่อนโพสต์ได้

---

### 9. Settings

| หมวด | รายละเอียด |
|------|------------|
| Facebook Connection | สถานะการเชื่อม, Reconnect, Sync Pages |
| App Settings | ค่าทั่วไปของระบบ |
| User Management | จัดการผู้ใช้และ Role (Super Admin) |
| Token Alerts | แจ้งเตือนเมื่อ User Token ใกล้หมดอายุ |

> การตั้งค่า **ต่อเพจ** อยู่ใน Module Facebook Pages (Page Settings) — ไม่ใช่หน้าใส่ token มือ

---

## Scheduler & Queue

### Scheduler (Vercel Cron)

- ทุก **1 นาที** เรียก `GET/POST /api/scheduler`
- ค้นหา posts ที่ `status = Scheduled` และ `publish_time <= now`
- ส่งเข้าคิว

### Queue

- โพสต์**ทีละเพจ**
- ถ้าเพจหนึ่ง Fail → **ห้ามหยุด** ต้องโพสต์เพจถัดไปต่อ
- **Retry ได้ 3 ครั้ง** ต่อเพจ

---

## Facebook Graph API

### รองรับการโพสต์

- Text
- Single Image
- Multiple Images
- Video

### วิธีได้ Token (ไม่ต้องหามือทีละเพจ)

ใช้ **Facebook App เดียว** (`FACEBOOK_APP_ID` + `FACEBOOK_APP_SECRET`) แล้วให้แอดมิน Connect ผ่าน OAuth:

```
แอดมินกด Connect Facebook
        ↓
Facebook OAuth (ขอ permissions)
        ↓
/api/facebook/callback แลก code → User Access Token
        ↓
แลกเป็น Long-lived User Token (~60 วัน)
        ↓
GET /me/accounts → ได้ทุกเพจ + Page Access Token ของแต่ละเพจ
        ↓
บันทึกลงตาราง facebook_pages
```

**API สำคัญ**

```http
GET https://graph.facebook.com/v21.0/me/accounts
  ?fields=id,name,category,picture,fan_count,access_token
  &access_token={USER_LONG_LIVED_TOKEN}
```

**Permissions ที่ต้องขอ**

| Permission | หน้าที่ |
|------------|---------|
| `pages_show_list` | ดูรายการเพจที่จัดการได้ |
| `pages_read_engagement` | อ่านข้อมูลเพจ |
| `pages_manage_posts` | สร้าง/แก้ไข/ลบโพสต์ |

> โหมด Development ใช้ได้กับ Admin/Developer ของ App เท่านั้น — Production ต้องผ่าน **App Review**

### Token Lifecycle

| Token | อายุ | ใช้ทำอะไร |
|-------|------|-----------|
| User Token (สั้น) | ~1–2 ชม. | หลัง Login ครั้งแรก |
| **User Token (long-lived)** | **~60 วัน** | เรียก `/me/accounts`, Sync Pages |
| **Page Access Token** | **ไม่หมดอายุ*** | โพสต์จริงไปแต่ละเพจ |

\* Page Token จาก long-lived User Token มักไม่มีวันหมดอายุ แต่อาจ invalid ถ้าแอดมินยกเลิกสิทธิ์แอป / เปลี่ยนรหัส / ถูกถอดสิทธิ์ Admin

**สิ่งที่ระบบต้องทำ**

- ก่อนโพสต์: ตรวจ Page Token ยังใช้ได้ (หรือจับ error จาก Graph API)
- ทุก ~50 วัน: แจ้งเตือน "กรุณา Reconnect Facebook" (User Token ใกล้หมด)
- ปุ่ม Refresh Token / Sync Pages: ดึง Page Token ชุดใหม่จาก `/me/accounts`

**ไม่ต้องเปลี่ยน token ทุกเพจทุก 60 วัน** — 60 วันใช้กับ User Token สำหรับ sync เท่านั้น โพสต์ประจำวันใช้ Page Token

### Error Handling

- try/catch ทุก Graph API call
- บันทึก Facebook Response ใน `publish_logs`
- แสดง Token Status ต่อเพจใน UI

---

## Database Schema (Supabase PostgreSQL)

```
profiles
facebook_pages
page_groups
page_group_items
posts
post_targets
post_images
post_videos
media_library
content_templates
publish_logs
settings
activity_logs
```

---

## Storage (Supabase)

| Bucket | หน้าที่ |
|--------|---------|
| `images` | รูปภาพ |
| `videos` | วิดีโอ |
| `logos` | โลโก้ |
| `temp` | ไฟล์ชั่วคราว |

---

## API Structure

```
/api/facebook/connect
/api/facebook/callback
/api/facebook/pages
/api/posts
/api/posts/publish
/api/posts/schedule
/api/scheduler
/api/media
/api/templates
/api/groups
/api/dashboard
```

---

## UI / UX

- Modern SaaS Dashboard — Minimal, Professional, Responsive
- Dark Mode / Light Mode
- shadcn/ui + Tailwind CSS
- Sidebar, Navbar, Cards, Tables, Dialogs, Dropdown, Popover, Tabs
- Loading Skeleton, Empty State, Pagination, Breadcrumb
- Command Palette
- Toast: Success / Error / Warning
- Loading & Progress indicators

---

## Security

- Supabase Auth + RBAC
- Middleware protection
- Zod input validation
- SQL Injection / XSS / CSRF protection
- Environment Variables
- Audit Logs (`activity_logs`)

---

## Error Handling

ทุก API ต้องมี:

- `try/catch`
- Logging
- Friendly error message
- Retry mechanism (queue level)

---

## Code Standards

| หลักการ | รายละเอียด |
|---------|------------|
| Language | TypeScript ทุกไฟล์ |
| Routing | App Router |
| Components | Server Components เป็นหลัก, Client เฉพาะจำเป็น |
| Data | React Query, Server Actions |
| Forms | React Hook Form + Zod |
| Tables | TanStack Table |
| Architecture | Feature-based folder, Repository Pattern, Service Layer |
| Quality | ESLint, Prettier, SOLID, Clean Code |
| UX | Loading Skeleton, Error Boundary, Suspense, Dynamic Import |
| Reusability | ทุก Component ต้อง reuse ได้ |

---

## Development Phases

> **กฎ:** ห้ามข้าม Phase — ทุก Phase ต้องอธิบายโครงสร้าง, สร้างโค้ดครบ, ตรวจ Error, สรุปผล, **รอยืนยันก่อนเริ่ม Phase ถัดไป**

| Phase | หัวข้อ | สถานะ |
|-------|--------|--------|
| 1 | Project Setup | ✅ เสร็จแล้ว |
| 2 | Authentication | ✅ เสร็จแล้ว |
| 3 | Facebook Integration | ✅ เสร็จแล้ว |
| 4 | Facebook Pages | ✅ เสร็จแล้ว |
| 5 | Page Groups | ✅ เสร็จแล้ว |
| 6 | Posts | ✅ เสร็จแล้ว |
| 7 | Media Library | ✅ เสร็จแล้ว |
| 8 | Content Templates | ✅ เสร็จแล้ว |
| 9 | Scheduler | ✅ เสร็จแล้ว |
| 10 | Queue | ✅ เสร็จแล้ว |
| 11 | Dashboard | ✅ เสร็จแล้ว |
| 12 | Calendar | ✅ เสร็จแล้ว |
| 13 | Publish Logs | ✅ เสร็จแล้ว |
| 14 | Settings | ✅ เสร็จแล้ว |
| 15 | Testing | ✅ เสร็จแล้ว |
| 16 | Optimization | 🔄 กำลังทำ |

---

## Future Features (Roadmap)

- Instagram Publishing
- Threads Publishing
- LINE OA
- AI Caption Generator / AI Rewrite
- Hashtag Generator
- Analytics Dashboard
- Image Watermark / Auto Resize
- Short URL
- Webhook
- Push Notification
- Mobile Responsive PWA

---

## Environment Variables (คาดการณ์)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Facebook
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
FACEBOOK_REDIRECT_URI=

# App
NEXT_PUBLIC_APP_URL=
CRON_SECRET=

# Vercel
VERCEL_URL=
```

---

## โครงสร้างโฟลเดอร์ (แนะนำ)

```
socialauto/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── pages/
│   │   ├── groups/
│   │   ├── posts/
│   │   ├── calendar/
│   │   ├── logs/
│   │   ├── media/
│   │   └── templates/
│   └── api/
│       ├── facebook/
│       ├── posts/
│       ├── scheduler/
│       ├── media/
│       ├── templates/
│       ├── groups/
│       └── dashboard/
├── components/
│   ├── ui/           # shadcn
│   └── features/     # feature components
├── lib/
│   ├── supabase/
│   ├── facebook/
│   ├── services/
│   └── utils/
├── hooks/
├── types/
├── supabase/
│   └── migrations/
└── PROJECT.md
```

---

## สรุป

โปรเจกต์ **Facebook Multi-Page Publisher** เป็นระบบ SaaS สำหรับแอดมินที่ดูแล Facebook หลายเพจ ออกแบบให้:

1. **1 Account → หลายเพจ → หลายกลุ่มคอนเทนต์** — Connect ครั้งเดียว จัดกลุ่มในระบบ
2. **ขยายได้** — เพจใหม่ Sync ได้, กลุ่มใหม่สร้างได้ ไม่ต้องแก้โค้ด
3. **ไม่ต้องใส่ token มือ** — ดึง Page Token อัตโนมัติจาก Graph API
4. **เสถียร** — Queue + Retry ไม่หยุดเมื่อเพจใดเพจหนึ่งล้มเหลว
5. **ครบวงจร** — จาก Draft → Schedule → Publish → Log
6. **พร้อม Production** — Auth, RBAC, Validation, Audit, Cron

**ขั้นตอนถัดไป:** เสร็จครบ Phase 1–16 ✅

---

## Phase 16 — สรุปผล (เสร็จแล้ว)

### สิ่งที่ทำ (Performance + DX + hardening)

- ลดภาระ Dashboard query
  - เปลี่ยนจาก service role มาเป็น session client (เคารพ RLS)
  - เพิ่ม DB helper functions:
    - `get_media_stats(p_user_id)` — นับจำนวนและรวมขนาด media แบบ aggregate ใน DB
    - `get_post_status_counts(p_user_id)` — นับจำนวนโพสต์ตามสถานะแบบ group-by
  - Migration: `supabase/migrations/20260708210000_optimization.sql`
- ทำ cron auth ให้ reuse ได้
  - `lib/cron/auth.ts` และนำไปใช้ใน `/api/scheduler`, `/api/queue`
- เพิ่ม indexes สำหรับ Queue/Logs/Calendar
  - Migration: `supabase/migrations/20260708211000_indexes.sql`

### ต้องรัน Migration

- `supabase/migrations/20260708210000_optimization.sql`
- `supabase/migrations/20260708211000_indexes.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน

---

## Phase 15 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- Unit tests ด้วย Vitest
  - Script: `npm run test:unit`
  - ไฟล์: `vitest.config.ts`, `tests/unit/*.test.ts`
- E2E smoke tests ด้วย Playwright
  - Script: `npm run test:e2e`
  - Config: `playwright.config.ts`
  - Tests: `tests/e2e/smoke.spec.ts`
  - ตั้งค่า `E2E_BASE_URL` ได้ (default `http://localhost:3000`)
  - Smoke checks:
    - `/api/health` ต้อง ok
    - `/api/scheduler` และ `/api/queue` ต้อง 401 เมื่อไม่ส่ง secret

### วิธีรัน

```bash
# unit tests
npm run test:unit

# e2e (ต้องรัน app ก่อน)
npm run dev
E2E_BASE_URL=http://localhost:3000 npm run test:e2e
```

---

## Phase 14 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- หน้า `/settings` ใช้งานได้จริง
  - Facebook Connection card (Connect / Sync / Disconnect) reuse จากโมดูล Pages
  - Token Alerts — แสดงเพจที่ token มีปัญหา (`token_status != active`) หรือถูกปิดใช้งาน
  - User Management (เฉพาะ Super Admin) — ดู/ค้นหา/เปลี่ยน Role และเปิด-ปิดผู้ใช้
- Server action `updateUserAdminAction` (ตรวจ permission `users.manage`)
- Services:
  - `lib/services/settings.service.ts` รวมข้อมูลหน้า settings
  - `lib/services/users.service.ts` สำหรับอ่าน/อัปเดต `profiles`

### ไฟล์สำคัญ

- `app/(dashboard)/settings/page.tsx`
- `components/features/settings/token-alerts-card.tsx`
- `components/features/settings/users-management-table.tsx`
- `lib/settings/actions.ts`
- `lib/services/settings.service.ts`
- `lib/services/users.service.ts`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน

---

## Phase 13 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- หน้า `/logs` แสดงประวัติการโพสต์แบบ “โพสต์ → เพจ” จาก `post_targets`
  - Search (หัวข้อโพสต์/ชื่อเพจ/error)
  - Filter สถานะ
  - Pagination
  - ดูรายละเอียดต่อรายการ (error, facebook_post_id, retry info)
  - Export CSV
- Service `lib/services/publish-logs.service.ts` ดึงข้อมูล join `post_targets` + `posts.title` + `facebook_pages`

### ไฟล์สำคัญ

- `app/(dashboard)/logs/page.tsx`
- `components/features/logs/publish-logs-table.tsx`
- `lib/services/publish-logs.service.ts`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน

---

## Phase 12 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- หน้า `/calendar` แสดงปฏิทินโพสต์รายเดือน
  - เปลี่ยนเดือนได้ด้วย `?month=YYYY-MM`
  - แสดงรายการโพสต์ในแต่ละวัน (เวลา + สถานะ)
- Service `lib/services/calendar.service.ts` ดึงโพสต์ตามช่วงเดือนด้วย `publish_at`
- Component `components/features/calendar/calendar-month-view.tsx` สำหรับ month grid + event chips

### ไฟล์สำคัญ

- `app/(dashboard)/calendar/page.tsx`
- `components/features/calendar/calendar-month-view.tsx`
- `lib/services/calendar.service.ts`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน

---

## Phase 11 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- Service `lib/services/dashboard.service.ts` รวมสถิติหลักแบบภาพรวม
  - จำนวนเพจทั้งหมด/เพจที่ active
  - จำนวนกลุ่มเพจ
  - จำนวนโพสต์แยกตามสถานะ (draft/scheduled/publishing/published/failed/cancelled)
  - Scheduled ที่จะถึงภายใน 30 นาที
  - งานที่กำลัง retry ในคิว (targets ที่มี `next_attempt_at`)
  - จำนวน templates (รวม/active)
  - จำนวน media และขนาดรวม
- API `GET /api/dashboard` (ต้อง login)
- หน้า `/dashboard` แสดงการ์ดสรุป + ตาราง “Scheduled ใกล้ถึง” และ “ล้มเหลวล่าสุด”

### API Endpoints

| Endpoint | Method | หน้าที่ |
|----------|--------|---------|
| `/api/dashboard` | GET | ดึงสถิติภาพรวมสำหรับหน้า Dashboard |

### ไฟล์สำคัญ

- `lib/services/dashboard.service.ts`
- `app/api/dashboard/route.ts`
- `app/(dashboard)/dashboard/page.tsx`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน

---

## Phase 10 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- Migration เพิ่มคอลัมน์สำหรับ retry/backoff ใน `post_targets`: `attempt_count`, `last_attempt_at`, `next_attempt_at`, `locked_at`
- Function สำหรับ claim งานคิวแบบ concurrency-safe: `public.claim_next_queue_targets(batch_size)` (service role only)
- Service `lib/services/queue.service.ts`
  - Claim งานทีละเพจ → โพสต์ → update target status
  - Retry สูงสุด 3 ครั้ง พร้อม backoff (1m / 5m / 15m)
  - เมื่อทุก target จบ (published/failed) จะสรุปสถานะ `posts` เป็น `published` หรือ `failed`
- API `GET/POST /api/queue` สำหรับ Cron/worker เรียกประมวลผลคิว (ใช้ `CRON_SECRET`)

### API Endpoints

| Endpoint | Method | หน้าที่ |
|----------|--------|---------|
| `/api/queue` | GET, POST | ประมวลผลคิวโพสต์ทีละเพจ (Retry + Finalize) |

### ไฟล์สำคัญ

- `supabase/migrations/20260708200000_queue.sql`
- `lib/services/queue.service.ts`
- `app/api/queue/route.ts`

### ตั้งค่า Database

รัน migration: `supabase/migrations/20260708200000_queue.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (33 routes)

---

## Phase 9 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- Migration เพิ่ม function สำหรับ Scheduler: `public.claim_due_scheduled_posts(batch_size)` (service role only)
- API `GET/POST /api/scheduler` สำหรับ Cron เรียกทุก 1 นาที
  - ป้องกันด้วย `CRON_SECRET` (รองรับ header `x-cron-secret` หรือ `Authorization: Bearer ...`)
  - Claim โพสต์ที่ `status = scheduled` และ `publish_at <= now()` แบบ concurrency-safe (ใช้ `FOR UPDATE SKIP LOCKED`)
  - เปลี่ยนสถานะโพสต์ที่ถูก claim เป็น `publishing` เพื่อส่งต่อให้ Phase 10 — Queue
- Service `lib/services/scheduler.service.ts` เรียก RPC ด้วย service role

### API Endpoints

| Endpoint | Method | หน้าที่ |
|----------|--------|---------|
| `/api/scheduler` | GET, POST | Cron เรียกเพื่อ claim scheduled posts ที่ถึงเวลา |

### ไฟล์สำคัญ

- `supabase/migrations/20260708190000_scheduler.sql`
- `lib/services/scheduler.service.ts`
- `app/api/scheduler/route.ts`

### ตั้งค่า Database

รัน migration: `supabase/migrations/20260708190000_scheduler.sql`

### ตั้งค่า Cron

- ตั้ง Vercel Cron ให้ยิงทุก 1 นาที มาที่ `/api/scheduler`
- ใส่ secret ผ่าน header `x-cron-secret: $CRON_SECRET` (หรือ `Authorization: Bearer $CRON_SECRET`)

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (32 routes)

---

## Phase 8 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- ตาราง `content_templates` + enum `template_category` + RLS
- หมวดหมู่: ทั่วไป, เฝ้าไข้, ดูแลผู้สูงอายุ, สุขภาพ/แผลกดทับ, โปรโมชั่น
- หน้า `/templates` — CRUD, Search, Filter หมวดหมู่, Pagination, Clone, เปิด/ปิดใช้งาน
- ปุ่ม **สร้างตัวอย่าง** — seed เทมเพลตตัวอย่าง 4 รายการ
- Stats — จำนวนเทมเพลตทั้งหมด, ใช้งานอยู่, แยกตามหมวดหมู่
- **Reuse** — Template Picker ในหน้า Posts เติม title, caption, รูป, วิดีโออัตโนมัติ
- API `GET/POST /api/templates`, `GET/PATCH/DELETE /api/templates/[id]`

### API Endpoints

| Endpoint | Method | หน้าที่ |
|----------|--------|---------|
| `/api/templates` | GET, POST | รายการ / สร้างเทมเพลต |
| `/api/templates/[id]` | GET, PATCH, DELETE | ดู / แก้ / ลบ |

### ไฟล์สำคัญ

- `supabase/migrations/20260708180000_content_templates.sql`
- `lib/services/templates.service.ts`
- `lib/templates/actions.ts`
- `lib/templates/constants.ts`
- `lib/validations/template.ts`
- `components/features/templates/templates-table.tsx`
- `components/features/templates/template-form-dialog.tsx`
- `components/features/templates/template-picker-dialog.tsx`
- `app/(dashboard)/templates/page.tsx`

### ตั้งค่า Database

รัน migration: `supabase/migrations/20260708180000_content_templates.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (32 routes)

---

## Phase 7 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- ตาราง `media_library` + Supabase Storage buckets (`images`, `videos`) + RLS
- หน้า `/media` — อัปโหลด Drag & Drop, โฟลเดอร์, Search, Filter, Grid Preview
- ลบไฟล์ (เดี่ยว/Bulk) — ลบทั้ง DB และ Storage
- Stats — จำนวนรูป/วิดีโอ, ขนาดรวม
- **Reuse** — Media Picker ในหน้า Posts เลือกรูป/วิดีโอจากคลังได้
- API `GET/POST /api/media`, `GET/PATCH/DELETE /api/media/[id]`

### ไฟล์สำคัญ

- `supabase/migrations/20260708170000_media_library.sql`
- `lib/services/media.service.ts`
- `lib/media/upload-client.ts`
- `lib/media/actions.ts`
- `components/features/media/media-upload-card.tsx`
- `components/features/media/media-grid.tsx`
- `components/features/media/media-picker-dialog.tsx`

### ตั้งค่า Database + Storage

รัน migration: `supabase/migrations/20260708170000_media_library.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (34 routes)

---

## Phase 6 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- ตาราง `posts`, `post_targets`, `post_images`, `post_videos` + RLS
- หน้า `/posts` — ตารางเต็มรูปแบบ, Search, Filter สถานะ, Pagination
- สร้าง/แก้ไขโพสต์ — Title, Caption (emoji), Destination (Group / Manual Pages)
- บันทึก Draft, ตั้งเวลา (Schedule), โพสต์ทันที (Publish Now)
- Clone / Duplicate, ลบ, ยกเลิก Schedule
- Bulk Actions — ลบ, โพสต์ทันที, ตั้งเวลา, เปลี่ยนกลุ่ม
- โพสต์ข้อความไป Facebook Graph API (`/{page-id}/feed`)
- RBAC — Editor บันทึก Draft ได้, Admin/Super Admin โพสต์/ตั้งเวลาได้

### API Endpoints

| Endpoint | Method | หน้าที่ |
|----------|--------|---------|
| `/api/posts` | GET, POST | รายการ / สร้างโพสต์ |
| `/api/posts/[id]` | GET, PATCH, DELETE | ดู / แก้ / ลบ |
| `/api/posts/publish` | POST | โพสต์ทันที |
| `/api/posts/schedule` | POST | ตั้งเวลาโพสต์ |

### ไฟล์สำคัญ

- `supabase/migrations/20260708160000_posts.sql`
- `lib/services/posts.service.ts`
- `lib/services/post-publish.service.ts`
- `lib/facebook/publish.ts`
- `lib/posts/actions.ts`
- `components/features/posts/posts-table.tsx`
- `components/features/posts/post-form-dialog.tsx`

### หมายเหตุ

- รูป/วิดีโอบันทึก URL ได้แล้ว — โพสต์จริงรองรับ**ข้อความ**ใน Phase นี้ (รูป/วิดีโอใน Phase 7)
- Scheduled posts จะถูก Cron ดึงไปโพสต์ใน **Phase 9 — Scheduler**

### ตั้งค่า Database

รัน migration: `supabase/migrations/20260708160000_posts.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (33 routes)

---

## Phase 5 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- ตาราง `page_groups`, `page_group_items` + RLS
- `facebook_pages.default_group_id` — กลุ่มเริ่มต้นต่อเพจ
- หน้า `/groups` — CRUD กลุ่มเพจ, Search, Pagination, Color Label
- เลือกหลายเพจในกลุ่ม (Page Picker + Select All)
- Stats cards — กลุ่มทั้งหมด, เปิดใช้งาน, เพจในกลุ่ม
- API `GET/POST /api/groups`, `GET/PATCH/DELETE /api/groups/[id]`
- Server Actions — สร้าง / แก้ไข / ลบกลุ่ม
- อัปเดต `/pages` — แสดงกลุ่มในตาราง + Default Group ใน Page Settings

### ไฟล์สำคัญ

- `supabase/migrations/20260708150000_page_groups.sql`
- `lib/services/page-groups.service.ts`
- `lib/groups/actions.ts`
- `lib/validations/page-group.ts`
- `components/features/groups/page-groups-table.tsx`
- `components/features/groups/group-form-dialog.tsx`
- `components/features/groups/page-picker.tsx`

### ตั้งค่า Database

รัน migration: `supabase/migrations/20260708150000_page_groups.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (32 routes)

---

## Phase 4 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- ตารางเพจเต็มรูปแบบ (`@tanstack/react-table`) — Search, Filter (สถานะ/Token), Pagination
- Stats cards — ทั้งหมด, เปิดใช้งาน, เพจใหม่, Token ปกติ
- Page Settings Dialog — เปิด/ปิดใช้งาน, หมายเหตุ, Token Status (read-only)
- ป้าย "เพจใหม่" + ปุ่ม Dismiss ทั้งหมด
- Server Actions + API `PATCH /api/facebook/pages/[id]`
- ปุ่ม **Sync / Refresh Token** บนการ์ดการเชื่อม

### ไฟล์สำคัญ

- `components/features/facebook/facebook-pages-table.tsx`
- `components/features/facebook/facebook-pages-stats.tsx`
- `components/features/facebook/page-settings-dialog.tsx`
- `components/features/facebook/token-status-badge.tsx`
- `lib/services/facebook-pages.service.ts`
- `lib/facebook/page-actions.ts`
- `lib/facebook/page-utils.ts`
- `lib/validations/facebook-page.ts`
- `app/api/facebook/pages/[id]/route.ts`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (32 routes)

---

## Phase 3 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- Facebook OAuth Connect Flow (`/api/facebook/connect` → callback)
- แลก Short-lived → Long-lived User Token
- ดึง `/me/accounts` และบันทึก Page Token ลง DB
- Sync Pages / Disconnect / Refresh Token
- ตาราง `facebook_connections`, `facebook_pages` + RLS
- หน้า `/pages` — Connect, สถานะการเชื่อม, รายการเพจเบื้องต้น

### API Endpoints

| Endpoint | Method | หน้าที่ |
|----------|--------|---------|
| `/api/facebook/connect` | GET | เริ่ม OAuth |
| `/api/facebook/callback` | GET | รับ code, บันทึก token |
| `/api/facebook/status` | GET | สถานะการเชื่อม |
| `/api/facebook/pages` | GET | รายการเพจ |
| `/api/facebook/pages/sync` | POST | Sync เพจใหม่ |
| `/api/facebook/disconnect` | POST | ยกเลิกการเชื่อม |

### ตั้งค่า Facebook App

1. สร้าง App ที่ [developers.facebook.com](https://developers.facebook.com)
2. เพิ่ม **Facebook Login** → Valid OAuth Redirect URI:
   `http://localhost:3000/api/facebook/callback`
3. ใส่ใน `.env.local`:

```env
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
FACEBOOK_REDIRECT_URI=http://localhost:3000/api/facebook/callback
```

4. รัน migration: `supabase/migrations/20260708140000_facebook_integration.sql`

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (32 routes)

---

## Phase 2 — สรุปผล (เสร็จแล้ว)

### สิ่งที่สร้าง

- Supabase Auth (Login / Register / Logout)
- `profiles` table + RLS + trigger สร้าง profile อัตโนมัติ
- Middleware ป้องกันเส้นทาง + ตรวจ RBAC
- Role: `super_admin`, `admin`, `editor`
- หน้า `/login`, `/register`, `/auth/callback`
- Sidebar แสดงผู้ใช้ + กรองเมนูตาม Role

### ไฟล์สำคัญ

- `lib/supabase/` — client, server, middleware, admin
- `lib/auth/` — actions, session, rbac, schemas
- `middleware.ts` — auth guard + role-based route access
- `supabase/migrations/20260708130000_profiles_and_auth.sql`

### ตั้งค่า Supabase (ต้องทำก่อนใช้งาน)

1. สร้างโปรเจกต์ที่ [supabase.com](https://supabase.com)
2. คัดลอก `.env.example` → `.env.local` แล้วใส่ค่า Supabase
3. รัน migration ใน SQL Editor ของ Supabase (ไฟล์ migration ด้านบน)
4. สมัครสมาชิกที่ `/register`
5. ตั้ง Super Admin คนแรก:

```sql
update public.profiles
set role = 'super_admin'
where email = 'your@email.com';
```

### RBAC สรุป

| Role | เข้าถึง |
|------|---------|
| Super Admin | ทุกเมนู รวม Settings |
| Admin | Dashboard, Pages, Groups, Posts, Calendar, Logs, Media, Templates |
| Editor | Dashboard, Posts, Media, Templates (Draft เท่านั้นใน Phase ถัดไป) |

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (29 routes + Middleware)

---

## Phase 1 — สรุปผล (เสร็จแล้ว)

### สิ่งที่ติดตั้ง

- Next.js 15.5 + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui (base-nova)
- ESLint + Prettier
- React Query, React Hook Form, Zod
- next-themes (Dark/Light Mode)
- Lucide Icons

### โครงสร้างที่สร้าง

- `app/(auth)/login` — หน้า Login placeholder
- `app/(dashboard)/*` — Dashboard + ทุก Module (placeholder)
- `app/api/*` — API routes (health + placeholder 501)
- `components/ui/` — shadcn components
- `components/features/` — layout, common
- `components/providers/` — React Query, Theme, Toast
- `lib/` — constants, navigation, supabase, facebook, services
- `types/`, `hooks/`, `supabase/migrations/`

### คำสั่งที่ใช้ได้

```bash
npm run dev          # รัน dev server
npm run build        # build production
npm run lint         # ตรวจ ESLint
npm run format       # format ด้วย Prettier
npm run typecheck    # ตรวจ TypeScript
```

### ตรวจสอบแล้ว

- `npm run typecheck` — ผ่าน
- `npm run lint` — ผ่าน
- `npm run build` — ผ่าน (27 routes)

---

*อัปเดตล่าสุด: 8 กรกฎาคม 2026*
