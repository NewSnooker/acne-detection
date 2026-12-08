import Image from "next/image";
import { FileImage, ImageUp, Lightbulb, ScanSearch } from "lucide-react";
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

export function UploadVisual() {
  return (
    <Frame>
      <div className="bg-card relative w-56 rounded-lg border p-3 shadow-sm">
        <div className="border-primary/40 bg-primary/5 flex flex-col items-center gap-1 rounded-md border-2 border-dashed py-4">
          <ImageUp className="text-primary h-7 w-7" />
          <span className="text-[11px] font-semibold">ลากรูปมาวาง</span>
          <span className="text-muted-foreground text-[10px]">
            JPEG / PNG ไม่เกิน 10 MB
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <FileImage className="text-muted-foreground h-4 w-4 shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between text-[10px]">
              <span>face.jpg</span>
              <span className="text-muted-foreground">2.1 MB</span>
            </div>
            <div className="bg-muted mt-1 h-1.5 rounded-full">
              <div className="bg-primary h-1.5 w-3/4 rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <span className="bg-card absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-medium shadow-sm">
        <Lightbulb className="text-tip-icon h-3 w-3" />
        คำแนะนำก่อนเริ่ม
      </span>
    </Frame>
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
