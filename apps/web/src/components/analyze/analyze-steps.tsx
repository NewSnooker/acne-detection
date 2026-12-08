import { Fragment } from "react";
import {
  Check,
  ChevronRight,
  ClipboardList,
  Loader2,
  ScanSearch,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { icon: Upload, label: "อัปโหลดรูปใบหน้า" },
  { icon: ScanSearch, label: "กดวิเคราะห์ด้วย AI" },
  { icon: ClipboardList, label: "ดูผลและคำแนะนำ" },
];

export type AnalyzeStage = "upload" | "ready" | "analyzing" | "done";

// ขั้นที่กำลังอยู่ (index) ตามสถานะหน้า — ขั้นก่อนหน้าถือว่าเสร็จแล้ว
const ACTIVE_STEP: Record<AnalyzeStage, number> = {
  upload: 0,
  ready: 1,
  analyzing: 1,
  done: 2,
};

// แถบขั้นตอน 1 2 3 บนหน้าวิเคราะห์ ขยับตามสถานะจริง
// เสร็จแล้ว = ติ๊กเขียว, กำลังทำ = ขอบไฮไลท์, ยังไม่ถึง = จาง
export function AnalyzeSteps({ stage }: { stage: AnalyzeStage }) {
  const active = ACTIVE_STEP[stage];
  return (
    <ol className="grid grid-cols-3 gap-2 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-1.5">
      {STEPS.map((step, i) => {
        const done = i < active || (stage === "done" && i === active);
        const current = i === active && !done;
        return (
          <Fragment key={step.label}>
            {i > 0 && (
              <li aria-hidden="true" className="hidden sm:block">
                <ChevronRight
                  className={cn(
                    "h-4 w-4",
                    i <= active ? "text-chart" : "text-muted-foreground/60",
                  )}
                />
              </li>
            )}
            <li
              aria-current={current ? "step" : undefined}
              className={cn(
                "bg-card flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-center text-xs transition-colors sm:h-9 sm:flex-row sm:gap-2 sm:px-3 sm:py-0 sm:text-sm",
                current &&
                  "border-chart bg-chart/10 ring-chart font-semibold ring-1",
                !done && !current && "text-muted-foreground",
              )}
            >
              <span className="flex items-center gap-1.5">
                {done ? (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check
                      className="h-3 w-3"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  </span>
                ) : (
                  <span
                    className={cn(
                      "text-xs font-bold",
                      current ? "text-chart" : "text-muted-foreground",
                    )}
                  >
                    {i + 1}
                  </span>
                )}
                {current && stage === "analyzing" ? (
                  <Loader2
                    className="text-chart h-4 w-4 shrink-0 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <step.icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      current ? "text-chart" : "text-muted-foreground",
                    )}
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="leading-tight">{step.label}</span>
              {done && <span className="sr-only">(เสร็จแล้ว)</span>}
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
