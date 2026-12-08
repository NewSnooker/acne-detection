import type { Metadata } from "next";
import { PublicPage } from "@/components/public/public-page";
import { getActiveModelMetrics } from "@/server/active-model";
import { ModelMetrics } from "@/components/knowledge/model-metrics";
import { SeverityLevels } from "@/components/knowledge/severity-levels";

export const metadata: Metadata = { title: "ความแม่นยำ" };

// อ่านค่าโมเดลที่ใช้งานอยู่ทุกครั้งที่เปิด (แอดมินเปลี่ยนโมเดลแล้วเห็นทันที)
export const dynamic = "force-dynamic";

// ความแม่นยำ (ข้อ 1.3.3.3) + เกณฑ์ความรุนแรง
export default async function AccuracyPage() {
  const activeModel = await getActiveModelMetrics();

  return (
    <PublicPage
      eyebrow="ความแม่นยำ"
      title="ความแม่นยำของ AI ที่ใช้งานอยู่"
      desc="โมเดล YOLO ที่ฝึกด้วยภาพสิว 6 ชนิด วัดผลด้วยตัวชี้วัดมาตรฐานของงานตรวจจับวัตถุ"
    >
      <ModelMetrics model={activeModel} />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl">เกณฑ์ประเมินความรุนแรง 3 ระดับ</h2>
          <p className="text-muted-foreground">
            ดูจากชนิดและจำนวนสิวที่ตรวจพบ แล้วให้คำแนะนำตามระดับ
          </p>
        </div>
        <SeverityLevels showAdvice />
      </div>
    </PublicPage>
  );
}
