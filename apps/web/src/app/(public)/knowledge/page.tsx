import type { Metadata } from "next";
import { CircleCheck, Stethoscope } from "lucide-react";
import { PublicPage, SectionHeading } from "@/components/public/public-page";
import {
  ACNE_CAUSES,
  SEE_DOCTOR_SIGNS,
  SKINCARE_BASICS,
} from "@/components/knowledge/content";
import { AcneTypeGrid } from "@/components/knowledge/acne-type-grid";
import { HolisticCare } from "@/components/knowledge/holistic-care";
import { siteConfig } from "@/config/site";
import { ThaiText } from "@/components/ui/thai-text";

export const metadata: Metadata = { title: "ความรู้เรื่องสิว" };

// ความรู้เรื่องสิว: ดูแลผิวแบบองค์รวม ข้อ 1.3.3.4 + พบแพทย์ (#care) แล้วตามด้วยสิว 6 ชนิด (#types)
export default function KnowledgePage() {
  return (
    <PublicPage
      eyebrow="ความรู้เรื่องสิว"
      title="รู้จักสิวและวิธีดูแลผิว"
      desc="การดูแลผิวแบบองค์รวมในชีวิตประจำวัน และสิว 6 ชนิดที่ระบบตรวจจับได้"
    >
      <section id="care" className="flex scroll-mt-28 flex-col gap-12">
        <SectionHeading
          eyebrow="ดูแลผิวแบบองค์รวม"
          title="ผิวดีเริ่มจากชีวิตประจำวัน"
          desc="สิวไม่ได้เกิดจากผิวอย่างเดียว การนอน ความเครียด และอาหารมีผลด้วย"
        />
        <HolisticCare />

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h3 className="text-2xl">ดูแลผิวพื้นฐาน</h3>
            <ul className="flex flex-col gap-2">
              {SKINCARE_BASICS.map((t) => (
                <li
                  key={t}
                  className="bg-card flex items-start gap-3 rounded-xl border p-4"
                >
                  <CircleCheck
                    className="text-primary mt-0.5 h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    <ThaiText text={t} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            <h3 className="text-2xl">สาเหตุของสิว</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {ACNE_CAUSES.map((c) => (
                <div
                  key={c.title}
                  className="bg-card flex flex-col gap-1 rounded-xl border p-4"
                >
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-muted-foreground text-sm">
                    <ThaiText text={c.desc} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-accent/40 flex flex-col gap-6 rounded-xl border p-6 md:flex-row md:items-start md:gap-10 md:p-8">
          <span className="bg-primary text-primary-foreground flex h-14 w-14 shrink-0 items-center justify-center rounded-xl">
            <Stethoscope className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-3">
            <h3 className="text-2xl md:text-3xl">เมื่อไรควรพบแพทย์ผิวหนัง</h3>
            <ul className="text-foreground/85 flex list-disc flex-col gap-1.5 pl-5">
              {SEE_DOCTOR_SIGNS.map((t) => (
                <li key={t}>
                  <ThaiText text={t} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        id="types"
        className="flex scroll-mt-28 flex-col gap-8 border-t pt-12"
      >
        <SectionHeading
          eyebrow="ชนิดของสิว"
          title={`สิว 6 ชนิดที่ ${siteConfig.name} ตรวจจับได้`}
          desc="แบ่งเป็น 3 กลุ่มตามความลึกของการอักเสบ ภาพทั้งหมดเป็นภาพจริงจากชุดข้อมูล"
        />
        <AcneTypeGrid detailed />
      </section>
    </PublicPage>
  );
}
