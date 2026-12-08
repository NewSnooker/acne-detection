import Link from "next/link";
import type { Metadata } from "next";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeControls } from "@/components/theme/theme-controls";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบ",
};

// พื้นกรมท่าลายจุด (สีเดียวกับแถบเมนู) + กล่องฟอร์มที่มีโลโก้อยู่ข้างใน
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-bg relative flex min-h-screen items-center justify-center p-4">
      <ThemeControls className="sidebar-theme absolute top-4 right-4 rounded-lg" />
      <div className="bg-card text-card-foreground w-full max-w-md rounded-xl border p-8 shadow-xl">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            aria-label="กลับหน้าแรก"
            className="rounded-lg transition-opacity hover:opacity-80"
          >
            <BrandLogo size="lg" stacked />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
