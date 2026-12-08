import { PageHeader } from "@/components/layout/page-header";
import { Lightbulb, ScanFace } from "lucide-react";
import { requireUserPage } from "@/lib/auth/guards";
import { ImageAnalyzer } from "@/components/analyze/image-analyzer";
import { HolisticCarePromo } from "@/components/knowledge/holistic-care-promo";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "วิเคราะห์สิวด้วย AI (AI Acne Analysis)",
};

export default async function AnalyzePage() {
  await requireUserPage();

  const activeModelCount = await prisma.aiModel.count({
    where: { isActive: true },
  });
  const isModelAvailable = activeModelCount > 0;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={ScanFace}
        title="วิเคราะห์สิวด้วย AI"
        description="อัปโหลดภาพถ่ายใบหน้า ระบบจะตรวจหาสิว 6 ชนิด บอกระดับความรุนแรง พร้อมคำแนะนำการดูแลผิว"
      />
      {/* แถบขั้นตอนอยู่ใน ImageAnalyzer เพื่อขยับตามสถานะ ปุ่มคำแนะนำส่งเข้าไปวางข้างแถบ */}
      <ImageAnalyzer
        isModelAvailable={isModelAvailable}
        // ข้อ 1.3.3.4: คำแนะนำองค์รวมก่อนเข้าสู่การประมวลผลภาพ
        toolbarEnd={
          <HolisticCarePromo
            trigger={
              <button
                type="button"
                className="bg-card hover:bg-muted inline-flex h-9 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors sm:w-auto"
              >
                <Lightbulb
                  className="text-tip-icon h-4 w-4"
                  aria-hidden="true"
                />
                คำแนะนำก่อนเริ่ม
              </button>
            }
          />
        }
      />
    </div>
  );
}
