"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/brand/brand-logo";
import {
  ScanFace,
  History,
  Users,
  ChevronRight,
  Activity,
  BrainCircuit,
} from "lucide-react";

export const userNav = [
  { href: "/analyze", label: "วิเคราะห์สิวด้วย AI", icon: ScanFace },
  { href: "/statistics", label: "ภาพรวมของฉัน", icon: Activity },
  { href: "/history", label: "ประวัติการวิเคราะห์", icon: History },
];

export const adminNav = [
  { href: "/admin/users", label: "จัดการผู้ใช้", icon: Users },
  { href: "/admin/models", label: "จัดการโมเดล AI", icon: BrainCircuit },
  { href: "/admin/statistics", label: "ภาพรวมระบบ", icon: Activity },
  {
    href: "/admin/history",
    label: "ประวัติการวิเคราะห์ทั้งหมด",
    icon: History,
  },
];

/** ชื่อหน้าที่แสดงในแถบบน — หาจากเมนู (path ที่ยาวที่สุดที่ตรงก่อน) */
export function pageTitle(pathname: string): string {
  const match = [...userNav, ...adminNav]
    .filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];
  return match?.label ?? "แดชบอร์ด";
}

export function SidebarContent({
  role,
  onNavigate,
}: {
  role: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isAdmin = role === "ADMIN";

  return (
    // sidebar-theme: เมนูข้างสีกรมท่า (ค่าสีอยู่ใน globals.css)
    <div className="sidebar-theme flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-14 shrink-0 items-center border-b px-5">
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="กลับหน้าแรก"
          className="inline-flex rounded-lg transition-opacity hover:opacity-80"
        >
          <BrandLogo size="sm" />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {userNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-accent-foreground font-semibold"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
              {active && <ChevronRight className="ml-auto h-3 w-3" />}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            <div className="text-muted-foreground mt-4 mb-1 px-3 text-xs font-semibold">
              ผู้ดูแลระบบ
            </div>
            {adminNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </>
        )}
      </nav>
    </div>
  );
}

export function Sidebar({ role }: { role: string }) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col md:flex">
      <SidebarContent role={role} />
    </aside>
  );
}
