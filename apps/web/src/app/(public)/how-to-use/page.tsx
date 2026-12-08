import type { Metadata } from "next";
import { BookOpen, ClipboardList, Upload } from "lucide-react";
import { PublicPage } from "@/components/public/public-page";

export const metadata: Metadata = { title: "วิธีใช้งาน" };

const STEPS = [
  {
    icon: BookOpen,
    title: "อ่านคำแนะนำก่อนเริ่ม",
    desc: "รู้วิธีดูแลผิวองค์รวมเบื้องต้น ทั้งการนอน ความเครียด และอาหาร ก่อนเข้าสู่การวิเคราะห์",
  },
  {
    icon: Upload,
    title: "อัปโหลดรูปใบหน้า",
    desc: "ถ่ายในที่แสงสว่างพอ เห็นผิวชัด ไฟล์ JPEG หรือ PNG ขนาดไม่เกิน 10 MB",
  },
  {
    icon: ClipboardList,
    title: "ดูผลและคำแนะนำ",
    desc: "เห็นกรอบสีแยกชนิดสิวบนรูป ระดับความรุนแรง คำแนะนำ และย้อนดูประวัติกับสถิติของตัวเองได้",
  },
];

export default function HowToUsePage() {
  return (
    <PublicPage
      eyebrow="ใช้งานง่าย 3 ขั้นตอน"
      title="จากรูปถ่าย สู่คำแนะนำดูแลผิว"
    >
      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="bg-card flex flex-col gap-3 rounded-xl border p-6"
          >
            <div className="flex items-center gap-3">
              <span className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-xl">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-muted-foreground text-sm font-semibold">
                ขั้นที่ {i + 1}
              </span>
            </div>
            <h2 className="text-xl">{step.title}</h2>
            <p className="text-muted-foreground">{step.desc}</p>
          </li>
        ))}
      </ol>
    </PublicPage>
  );
}
