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
      <div className="min-w-0">
        <h1 className="flex items-center gap-2.5 text-xl font-bold tracking-tight sm:text-2xl">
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
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  );
}
