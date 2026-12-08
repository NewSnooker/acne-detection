import type { Metadata } from "next";
import { PublicPage } from "@/components/public/public-page";

export const metadata: Metadata = { title: "คำถามที่พบบ่อย" };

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
    q: "รูปของฉันถูกเก็บไว้อย่างไร",
    a: "รูปผูกกับบัญชีของคุณ เปิดดูได้เฉพาะเจ้าของรูปและผู้ดูแลระบบ และลบประวัติเองได้",
  },
  {
    q: "ต้องสมัครสมาชิกก่อนไหม",
    a: "ต้องเข้าสู่ระบบเพื่อวิเคราะห์และบันทึกประวัติ สมัครด้วยอีเมลหรือเข้าด้วยบัญชี Google ได้",
  },
];

export default function FaqPage() {
  return (
    <PublicPage
      eyebrow="คำถามที่พบบ่อย"
      title="สงสัยตรงไหน ดูคำตอบได้ที่นี่"
      className="max-w-3xl"
    >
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
            <p className="text-muted-foreground mt-3">{item.a}</p>
          </details>
        ))}
      </div>
    </PublicPage>
  );
}
