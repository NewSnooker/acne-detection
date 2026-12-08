import {
  FileImage,
  ImageUp,
  MousePointer2,
  ScanSearch,
} from "lucide-react";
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

// ไอคอนหน้าแบบลายเส้น (ไม่ใช้ภาพคน) — กรอบสิวเป็นพิกัดใน viewBox 120x90
type GlyphBox = { cls: string; x: number; y: number; s: number };
const FACE_BOXES: GlyphBox[] = [
  { cls: "papule", x: 52, y: 22, s: 6 },
  { cls: "pustule", x: 64, y: 26, s: 6 },
  { cls: "papule", x: 38, y: 50, s: 6 },
  { cls: "papule", x: 43, y: 58, s: 5 },
  { cls: "papule", x: 75, y: 49, s: 6 },
  { cls: "pustule", x: 72, y: 58, s: 5 },
  { cls: "whitehead", x: 57, y: 75, s: 5 },
];
// นับผลและระดับจากกรอบในไอคอน ด้วยเกณฑ์เดียวกับระบบ
const FACE_COUNTS = FACE_BOXES.reduce<Record<string, number>>((acc, b) => {
  acc[b.cls] = (acc[b.cls] ?? 0) + 1;
  return acc;
}, {});
const FACE_SEVERITY = SEVERITY_LABELS[calculateSeverity(FACE_COUNTS)];
const TOP_COUNTS = Object.entries(FACE_COUNTS)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3);

function FaceGlyph({ showBoxes = false }: { showBoxes?: boolean }) {
  return (
    <div className="bg-primary/10 absolute inset-0">
      <svg
        viewBox="0 0 120 90"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary h-full w-full"
      >
        <ellipse cx="60" cy="48" rx="27" ry="33" />
        <path d="M35 36 C 40 14, 80 14, 85 36" />
        <path d="M33 46 C 29 46, 29 56, 34 56" />
        <path d="M87 46 C 91 46, 91 56, 86 56" />
        <circle cx="50" cy="42" r="1.8" fill="currentColor" />
        <circle cx="70" cy="42" r="1.8" fill="currentColor" />
        <path d="M60 46 L 58 55 L 61 55" />
        <path d="M52 64 Q 60 69 68 64" />
        {showBoxes &&
          FACE_BOXES.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.s}
              height={b.s}
              rx="1"
              strokeWidth="1.5"
              stroke={ACNE_COLORS[b.cls]}
              fill={ACNE_COLORS[b.cls]}
              fillOpacity="0.25"
            />
          ))}
      </svg>
    </div>
  );
}

function DraggedPhoto({ className }: { className?: string }) {
  return (
    <div className={`bg-card rounded-md border p-1 shadow-lg ${className ?? ""}`}>
      <div className="relative h-12 w-12 overflow-hidden rounded-sm">
<FaceGlyph />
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

export function AnalyzeVisual() {
  return (
    <Frame>
      <div className="bg-card relative w-56 rounded-lg border p-3 shadow-sm">
        <div className="relative h-20 overflow-hidden rounded-md">
<FaceGlyph />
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
<FaceGlyph showBoxes />
          
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span
            className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${FACE_SEVERITY.bg} ${FACE_SEVERITY.color}`}
          >
            {FACE_SEVERITY.label}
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
