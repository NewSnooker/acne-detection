import { ChevronRight, ClipboardList, ScanSearch, Upload } from "lucide-react";
import { SectionHeading } from "./public-page";
import { ThaiText } from "@/components/ui/thai-text";
import { AnalyzeVisual, ResultVisual, UploadVisual } from "./step-visuals";

// ชื่อขั้นตอนและไอคอนตรงกับแถบขั้นตอนในหน้าวิเคราะห์ (analyze/page.tsx)
const STEPS = [
  {
    icon: Upload,
    visual: UploadVisual,
    title: "อัปโหลดรูปใบหน้า",
    desc: "ถ่ายในที่แสงสว่าง เห็นผิวชัด ไฟล์ JPEG หรือ PNG ไม่เกิน 10 MB พร้อมคำแนะนำดูแลผิวก่อนเริ่ม",
  },
  {
    icon: ScanSearch,
    visual: AnalyzeVisual,
    title: "กดวิเคราะห์ด้วย AI",
    desc: "AI ตรวจหาและแยกชนิดสิวทั้ง 6 แบบบนรูป ใช้เวลาไม่กี่วินาที",
  },
  {
    icon: ClipboardList,
    visual: ResultVisual,
    title: "ดูผลและคำแนะนำ",
    desc: "เห็นกรอบสีแยกชนิดสิวบนรูป ระดับความรุนแรง คำแนะนำ และย้อนดูประวัติกับสถิติของตัวเองได้",
  },
];

const FAQ = [
  {
    q: "ผลจาก AI ใช้แทนการวินิจฉัยของแพทย์ได้ไหม",
    a: "ไม่ได้ ผลเป็นการประเมินเบื้องต้นเท่านั้น ใช้ประกอบการตัดสินใจว่าควรไปพบแพทย์หรือไม่",
  },
  {
    q: "ควรถ่ายรูปแบบไหนให้ได้ผลดี",
    a: "ถ่ายหน้าตรงในที่แสงธรรมชาติ ไม่ใช้ฟิลเตอร์ ไม่แต่งหน้า และให้ผิวอยู่ในโฟกัส",
  },
  {
    q: "รูปของฉันปลอดภัยไหม",
    a: "รูปใช้เพื่อวิเคราะห์ผิวของคุณเท่านั้น และไม่เปิดเผยต่อสาธารณะ",
  },
  {
    q: "ต้องสมัครสมาชิกก่อนไหม",
    a: "ต้องเข้าสู่ระบบเพื่อวิเคราะห์และบันทึกประวัติ สมัครด้วยอีเมลหรือเข้าด้วยบัญชี Google ได้",
  },
];

// วิธีใช้งาน 3 ขั้นตอน (อยู่ในหน้าหลัก #how)
export function HowItWorks() {
  return (
    <section id="how" className="bg-card scroll-mt-28 border-y">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16">
        <SectionHeading
          eyebrow="ใช้งานง่าย 3 ขั้นตอน"
          title="จากรูปถ่าย สู่คำแนะนำดูแลผิว"
        />
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="bg-background relative flex flex-col gap-4 rounded-xl border p-4"
            >
              <step.visual />
              <div className="flex flex-col gap-2 px-2 pb-2">
                <div className="flex items-center gap-3">
                  <span className="bg-primary text-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                    {i + 1}
                  </span>
                  <step.icon
                    className="text-muted-foreground h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-xl">{step.title}</h3>
                </div>
                <p className="text-muted-foreground">
                  <ThaiText text={step.desc} />
                </p>
              </div>
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="bg-card text-primary absolute top-24 -right-7 z-10 hidden h-8 w-8 items-center justify-center rounded-full border md:flex"
                >
                  <ChevronRight className="h-4 w-4" />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// คำถามที่พบบ่อย (อยู่ในหน้าหลัก #faq)
export function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto flex w-full max-w-3xl scroll-mt-28 flex-col gap-6 px-4 py-16"
    >
      <SectionHeading
        eyebrow="คำถามที่พบบ่อย"
        title="สงสัยตรงไหน ดูคำตอบได้ที่นี่"
        center
      />
      <div className="flex flex-col gap-3">
        {FAQ.map((item, i) => (
          <details
            key={item.q}
            open={i === 0}
            className="group bg-card rounded-xl border px-5 py-4"
          >
            <summary className="cursor-pointer list-none text-lg font-semibold marker:hidden">
              <span className="flex items-center justify-between gap-4">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-muted-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <p className="text-muted-foreground mt-3">
              <ThaiText text={item.a} />
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
