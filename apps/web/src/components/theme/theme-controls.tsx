"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_BUTTON =
  "text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors outline-none focus-visible:ring-2";

// ปุ่มสลับโหมดสว่าง/มืด ใช้ทั้งหน้าแรกและแดชบอร์ด (เว็บมีธีมสีเดียว)
export function ThemeControls({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // อ่านค่าหลัง mount เท่านั้น เพราะฝั่ง server ไม่รู้ค่าที่ผู้ใช้เลือก
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={ICON_BUTTON}
        aria-label={isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
        title={isDark ? "โหมดสว่าง" : "โหมดมืด"}
      >
        {!mounted ? (
          <span className="h-4 w-4" />
        ) : isDark ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
