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

export function UploadVisual() {
  return (
    <Frame>
      <div className="bg-card relative w-56 rounded-lg border p-3 shadow-sm">
        {/* กล่องอัปโหลดในสถานะ "กำลังลากรูปมาวาง" */}
        <div className="border-primary bg-primary/10 relative flex h-32 flex-col items-center justify-end gap-0.5 rounded-md border-2 border-dashed pb-2.5">
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 rotate-6">
            <div className="bg-card rounded-md border p-1 shadow-lg">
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
            <MousePointer2 className="fill-foreground text-card absolute top-7 -right-5 h-6 w-6 -rotate-6 drop-shadow" />
          </div>
          <span className="text-primary text-[11px] font-semibold">
            ปล่อยรูปเพื่ออัปโหลด
          </span>
          <span className="text-muted-foreground text-[10px]">
            JPEG / PNG ไม่เกิน 10 MB
          </span>
        </div>
        <div className="text-muted-foreground mt-2 flex items-center gap-1.5 text-[10px]">
          <ImageUp className="h-3.5 w-3.5" />
          หรือกดเลือกไฟล์จากเครื่อง
        </div>
      </div>
    </Frame>
  );
}

export function AnalyzeVisual() {
  return (
    <Frame>
      <div className="bg-card relative w-56 rounded-lg border p-3 shadow-sm">
        <div className="relative h-20 overflow-hidden rounded-md">
          <Image
            src={HERO.src}
            alt=""
            fill
            sizes="224px"
            className="object-cover"
          />
          <div className="bg-primary/10 absolute inset-x-0 top-0 h-1/2 border-b-2 border-chart" />
        </div>
        <div className="mt-2 flex items-center gap-2 text-[10px]">
          <span className="text-muted-foreground">กำลังตรวจหาสิว...</span>
          <span className="text-muted-foreground ml-auto">50%</span>
        </div>
        <div className="bg-muted mt-1 h-1.5 rounded-full">
          <div className="bg-primary h-1.5 w-1/2 rounded-full" />
        </div>
        <div className="bg-primary text-primary-foreground mt-2 flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-semibold">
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
