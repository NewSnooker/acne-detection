import Image from "next/image";
import {
  FileImage,
  ImageUp,
  MousePointer2,
  ScanSearch,
} from "lucide-react";
import { ACNE_SAMPLES } from "@/components/knowledge/acne-samples";
import { calculateSeverity } from "@/server/analyze";
import { ACNE_COLORS, ACNE_LABELS, SEVERITY_LABELS } from "@/types/analyze";

// ภาพประกอบ 3 ขั้นตอน: อินโฟกราฟิกผสมหน้าจอจำลอง (วาดด้วย JSX ไม่ใช่ภาพหน้าจอจริง)
// ทุกชิ้นเป็นภาพตกแต่ง จึงซ่อนจาก screen reader (ข้อความจริงอยู่ในการ์ดขั้นตอน)

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="bg-muted/60 relative flex h-48 items-center justify-center overflow-hidden rounded-lg border"
    >
      <div className="bg-primary/5 absolute -top-10 -right-10 h-32 w-32 rounded-full" />
      <div className="bg-primary/5 absolute -bottom-12 -left-8 h-28 w-28 rounded-full" />
      {children}
    </div>
  );
}

// ใช้ภาพวาดประกอบเดียวกับหน้าหลัก และนับผล/ระดับจากกรอบจริงด้วยเกณฑ์เดียวกับระบบ
const HERO = ACNE_SAMPLES.hero;
const HERO_COUNTS = HERO.boxes.reduce<Record<string, number>>((acc, b) => {
  acc[b.cls] = (acc[b.cls] ?? 0) + 1;
  return acc;
}, {});
const HERO_SEVERITY = SEVERITY_LABELS[calculateSeverity(HERO_COUNTS)];
const TOP_COUNTS = Object.entries(HERO_COUNTS)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3);

function DraggedPhoto({ className }: { className?: string }) {
  return (
    <div className={`bg-card rounded-md border p-1 shadow-lg ${className ?? ""}`}>
      <div className="relative h-12 w-12 overflow-hidden rounded-sm">
        <Image
          src={HERO.src}
          alt=""
          fill
          sizes="48px"
          className="object-cover"
        />
      </div>
      <div className="mt-0.5 flex items-center gap-1 px-0.5 text-[9px]">
        <FileImage className="text-muted-foreground h-2.5 w-2.5" />
        face.jpg
      </div>
    </div>
  );
}

export function UploadVisual() {
  return (
    <Frame>
      {/* กล่องอัปโหลดในสถานะ "กำลังลากรูปมาวาง" ขยับไปซ้ายเพื่อเว้นที่ให้รูปที่ลากมาจากด้านขวา */}
      <div className="bg-card relative mr-16 w-48 rounded-lg border p-3 shadow-sm">
        <div className="border-primary bg-primary/10 flex h-28 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed">
          <ImageUp className="text-primary h-7 w-7" />
          <span className="text-primary text-[11px] font-semibold">
            ปล่อยรูปเพื่ออัปโหลด
          </span>
          <span className="text-muted-foreground text-[10px]">
            JPEG / PNG ไม่เกิน 10 MB
          </span>
        </div>
      </div>
      {/* เส้นทางลาก: จากขอบขวาโค้งเข้าหากล่อง */}
      <svg
        viewBox="0 0 120 80"
        fill="none"
        className="text-primary/40 absolute right-8 bottom-8 h-20 w-28"
      >
        <path
          d="M100 72 C 105 40, 80 15, 40 8"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
      {/* ร่องรอยรูประหว่างทาง + รูปที่กำลังลาก */}
      <DraggedPhoto className="absolute right-2 bottom-3 rotate-[18deg] opacity-25" />
      <div className="absolute top-4 right-[4.25rem] -rotate-[10deg]">
        <DraggedPhoto />
        <MousePointer2 className="fill-foreground text-card absolute -right-2 -bottom-3 h-6 w-6 drop-shadow" />
      </div>
    </Frame>
  );
}

// ขั้นที่ 2: สแกนไปแล้วถึงเส้นนี้ (ร้อยละจากบน) กรอบสิวเหนือเส้นจะโผล่แล้ว
const SCAN_AT = 62;
const SCANNED_BOXES = HERO.boxes.filter((b) => b.y + b.h <= SCAN_AT);
const CORNERS = [
  "top-1.5 left-1.5 border-t-2 border-l-2 rounded-tl",
  "top-1.5 right-1.5 border-t-2 border-r-2 rounded-tr",
  "bottom-1.5 left-1.5 border-b-2 border-l-2 rounded-bl",
  "bottom-1.5 right-1.5 border-b-2 border-r-2 rounded-br",
];

export function AnalyzeVisual() {
  return (
    <Frame>
      <div className="bg-card relative w-60 rounded-lg border p-3 shadow-sm">
        <div className="flex gap-3">
          <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-md">
            <Image
              src={HERO.src}
              alt=""
              fill
              sizes="128px"
              className="object-cover"
            />
            {/* ส่วนที่สแกนผ่านแล้ว + เส้นสแกน */}
            <div
              className="bg-chart/15 absolute inset-x-0 top-0"
              style={{ height: `${SCAN_AT}%` }}
            />
            <div
              className="bg-chart absolute inset-x-0 h-0.5 shadow-[0_0_6px_1px_hsl(var(--chart))]"
              style={{ top: `${SCAN_AT}%` }}
            />
            {SCANNED_BOXES.map((b, i) => (
              <span
                key={i}
                className="absolute rounded-[2px] border"
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  width: `${b.w}%`,
                  height: `${b.h}%`,
                  borderColor: ACNE_COLORS[b.cls],
                }}
              />
            ))}
            {/* กรอบเล็งสี่มุม */}
            {CORNERS.map((c) => (
              <span key={c} className={`absolute h-3 w-3 border-white ${c}`} />
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 text-[10px]">
            <span className="text-chart inline-flex items-center gap-1 font-semibold">
              <ScanSearch className="h-3.5 w-3.5" />
              กำลังสแกน
            </span>
            <div className="bg-muted h-1.5 rounded-full">
              <div
                className="bg-chart h-1.5 rounded-full"
                style={{ width: `${SCAN_AT}%` }}
              />
            </div>
            <span className="text-muted-foreground">
              พบแล้ว {SCANNED_BOXES.length} จุด
            </span>
          </div>
        </div>
        <div className="bg-primary text-primary-foreground mt-3 flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold">
          <ScanSearch className="h-3.5 w-3.5" />
          วิเคราะห์ด้วย AI
        </div>
      </div>
    </Frame>
  );
}

export function ResultVisual() {
  return (
    <Frame>
      <div className="bg-card relative flex w-64 gap-3 rounded-lg border p-3 shadow-sm">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-md">
          <Image
            src={HERO.src}
            alt=""
            fill
            sizes="128px"
            className="object-cover"
          />
          {HERO.boxes.map((b, i) => (
            <span
              key={i}
              className="absolute rounded-[2px] border"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${b.w}%`,
                height: `${b.h}%`,
                borderColor: ACNE_COLORS[b.cls],
              }}
            />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span
            className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${HERO_SEVERITY.bg} ${HERO_SEVERITY.color}`}
          >
            {HERO_SEVERITY.label}
          </span>
          {TOP_COUNTS.map(([cls, n]) => (
            <div key={cls} className="flex items-center gap-1.5 text-[10px]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: ACNE_COLORS[cls] }}
              />
              <span className="truncate">{ACNE_LABELS[cls]}</span>
              <span className="text-muted-foreground ml-auto">{n}</span>
            </div>
          ))}
          <div className="bg-tip mt-auto space-y-1 rounded-md p-1.5">
            <div className="bg-foreground/15 h-1 w-full rounded-full" />
            <div className="bg-foreground/15 h-1 w-2/3 rounded-full" />
          </div>
        </div>
      </div>
    </Frame>
  );
}
