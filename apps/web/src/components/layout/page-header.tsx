import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** หัวหน้าเพจ: ชื่อหน้า + คำอธิบายสั้น และปุ่ม/ตัวกรองทางขวา (ถ้ามี) */
export function PageHeader({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* มือถือ: ชื่อหน้าอยู่กลาง / จอใหญ่: ชิดซ้าย */}
      <div className="min-w-0 text-center sm:text-start">
        <h1 className="flex flex-col items-center justify-center gap-2 text-xl font-bold tracking-tight sm:flex-row sm:justify-start sm:gap-2.5 sm:text-2xl">
          {Icon && (
            <span className="bg-chart/10 text-chart flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>
        )}
      </div>
      {children && (
        <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto">
          {children}
        </div>
      )}
    </div>
  );
}
