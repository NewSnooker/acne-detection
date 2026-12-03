import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// การ์ดตัวเลขสรุปแบบเตี้ย (ใช้ทั้งภาพรวมของฉันและภาพรวมระบบ) — สูงเท่ากันทุกใบ
export function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  note,
  valueClassName,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  unit?: string;
  note?: string;
  valueClassName?: string;
}) {
  return (
    <div className="bg-card flex h-14 items-center gap-3 rounded-xl border px-3 sm:h-[76px] sm:px-4">
      <div className="bg-muted text-chart flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-muted-foreground truncate text-xs font-medium">
          {label}
        </p>
        <p className="flex items-baseline gap-1.5">
          <span className={cn("truncate text-xl font-bold", valueClassName)}>
            {value}
          </span>
          {unit && (
            <span className="text-muted-foreground text-xs">{unit}</span>
          )}
        </p>
      </div>
      {note && (
        <span className="text-muted-foreground hidden shrink-0 text-xs xl:block">
          {note}
        </span>
      )}
    </div>
  );
}
