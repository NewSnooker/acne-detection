"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { PUBLIC_NAV } from "./nav-items";

// เมนูหลักของหน้าสาธารณะ — แต่ละเมนูเป็นหน้าแยก ไฮไลต์ตามหน้าที่เปิดอยู่
// mobile = แถบเลื่อนแนวนอนใต้ header
export function PublicNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // มือถือ: เลื่อนแถบเมนูให้เห็นเมนูของหน้าที่เปิดอยู่
  useEffect(() => {
    if (!mobile) return;
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [mobile, pathname]);

  return (
    <nav
      ref={navRef}
      aria-label={mobile ? "เมนูหลัก (มือถือ)" : "เมนูหลัก"}
      className={
        mobile
          ? "scrollbar-thin flex gap-5 overflow-x-auto px-4 lg:hidden"
          : "hidden items-center gap-6 self-stretch lg:flex"
      }
    >
      {PUBLIC_NAV.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center border-b-2 text-sm whitespace-nowrap transition-colors",
              mobile ? "py-2.5" : "self-stretch",
              isActive
                ? "border-primary text-foreground font-medium"
                : "text-muted-foreground hover:text-foreground border-transparent",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
