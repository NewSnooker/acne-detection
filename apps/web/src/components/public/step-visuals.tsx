import Image from "next/image";
import { Brain, FileImage, ImageUp, Moon, Salad } from "lucide-react";
import { ACNE_COLORS, ACNE_LABELS } from "@/types/analyze";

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

const GUIDE_TIPS = [
  { icon: Moon, label: "นอนพอ" },
  { icon: Brain, label: "ลดเครียด" },
  { icon: Salad, label: "อาหาร" },
];

export function GuideVisual() {
  return (
    <Frame>
      <div className="bg-card relative w-56 rounded-lg border p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="bg-primary h-2 w-2 rounded-full" />
          <span className="text-xs font-semibold">ก่อนเริ่มวิเคราะห์</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {GUIDE_TIPS.map((tip) => (
            <div
              key={tip.label}
              className="bg-primary/5 flex flex-col items-center gap-1 rounded-md py-2"
            >
              <tip.icon className="text-primary h-5 w-5" />
              <span className="text-[11px]">{tip.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="bg-muted h-1.5 w-full rounded-full" />
          <div className="bg-muted h-1.5 w-4/5 rounded-full" />
        </div>
        <div className="bg-primary text-primary-foreground mt-3 rounded-md py-1.5 text-center text-[11px] font-semibold">
          เข้าใจแล้ว
        </div>
      </div>
    </Frame>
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
    </Frame>
  );
}

// กรอบตัวอย่างวางทับรูป (ตำแหน่งเป็น % ของรูป)
const SAMPLE_BOXES = [
  { cls: "papule", top: 18, left: 22, size: 16 },
  { cls: "papule", top: 52, left: 58, size: 14 },
  { cls: "pustule", top: 30, left: 62, size: 15 },
  { cls: "blackhead", top: 66, left: 20, size: 11 },
];

const SAMPLE_COUNTS = [
  { cls: "papule", n: 6 },
  { cls: "pustule", n: 3 },
  { cls: "blackhead", n: 2 },
];

export function ResultVisual() {
  return (
    <Frame>
      <div className="bg-card relative flex w-60 gap-3 rounded-lg border p-3 shadow-sm">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md">
          <Image
            src="/landing/papule.jpg"
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
          {SAMPLE_BOXES.map((b, i) => (
            <span
              key={i}
              className="absolute rounded-sm border-2"
              style={{
                top: `${b.top}%`,
                left: `${b.left}%`,
                width: `${b.size}%`,
                height: `${b.size}%`,
                borderColor: ACNE_COLORS[b.cls],
              }}
            />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="w-fit rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600">
            ปานกลาง
          </span>
          {SAMPLE_COUNTS.map((c) => (
            <div key={c.cls} className="flex items-center gap-1.5 text-[10px]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: ACNE_COLORS[c.cls] }}
              />
              <span className="truncate">{ACNE_LABELS[c.cls]}</span>
              <span className="text-muted-foreground ml-auto">{c.n}</span>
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
