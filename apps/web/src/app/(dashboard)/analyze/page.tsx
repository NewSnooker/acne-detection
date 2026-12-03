import { PageHeader } from "@/components/layout/page-header";
import { Fragment } from "react";
import {
  ChevronRight,
  ClipboardList,
  Lightbulb,
  ScanSearch,
  Upload,
  ScanFace,
} from "lucide-react";
import { requireUserPage } from "@/lib/auth/guards";
import { ImageAnalyzer } from "@/components/analyze/image-analyzer";
import { HolisticCarePromo } from "@/components/knowledge/holistic-care-promo";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "วิเคราะห์สิวด้วย AI (AI Acne Analysis)",
};

const STEPS = [
  { icon: Upload, label: "อัปโหลดรูปใบหน้า" },
  { icon: ScanSearch, label: "กดวิเคราะห์ด้วย AI" },
  { icon: ClipboardList, label: "ดูผลและคำแนะนำ" },
];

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
      {/* แถบขั้นตอน — มือถือ: 3 ช่องเท่ากันแถวเดียว + ปุ่มคำแนะนำเต็มความกว้าง */}
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <ol className="grid grid-cols-3 gap-2 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-1.5">
          {STEPS.map((step, i) => (
            <Fragment key={step.label}>
              {i > 0 && (
                <li aria-hidden="true" className="hidden sm:block">
                  <ChevronRight className="text-muted-foreground/60 h-4 w-4" />
                </li>
              )}
              <li className="bg-card flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-center text-xs sm:h-9 sm:flex-row sm:gap-2 sm:px-3 sm:py-0 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <span className="text-chart text-xs font-bold">{i + 1}</span>
                  <step.icon
                    className="text-muted-foreground h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                </span>
                <span className="leading-tight">{step.label}</span>
              </li>
            </Fragment>
          ))}
        </ol>

        {/* ข้อ 1.3.3.4: คำแนะนำองค์รวมก่อนเข้าสู่การประมวลผลภาพ */}
        <HolisticCarePromo
          trigger={
            <button
              type="button"
              className="bg-card hover:bg-muted inline-flex h-9 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors sm:w-auto"
            >
              <Lightbulb className="text-tip-icon h-4 w-4" aria-hidden="true" />
              คำแนะนำก่อนเริ่ม
            </button>
          }
        />
      </div>

      <ImageAnalyzer isModelAvailable={isModelAvailable} />
    </div>
  );
}
