import { LoginForm } from "@/components/features/auth/login-form";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    redirectTo?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <div className="bg-muted/30 flex min-h-svh items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        {params.error === "inactive" ? (
          <p className="text-destructive rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center text-sm">
            บัญชีถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ
          </p>
        ) : null}
        {params.error === "auth_callback_failed" ? (
          <p className="text-destructive rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center text-sm">
            ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง
          </p>
        ) : null}
        {params.error === "config" ? (
          <p className="text-destructive rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-center text-sm">
            ระบบยังตั้งค่า Supabase ไม่ครบ กรุณา rebuild Docker พร้อม env
          </p>
        ) : null}
        <LoginForm />
      </div>
    </div>
  );
}
