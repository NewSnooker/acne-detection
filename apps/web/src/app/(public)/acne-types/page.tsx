import type { Metadata } from "next";
import { PublicPage } from "@/components/public/public-page";
import { AcneTypeGrid } from "@/components/knowledge/acne-type-grid";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "ชนิดของสิว" };

export default function AcneTypesPage() {
  return (
    <PublicPage
      eyebrow="ชนิดของสิว"
      title={`สิว 6 ชนิดที่ ${siteConfig.name} ตรวจจับได้`}
      desc="แบ่งเป็น 3 กลุ่มตามความลึกของการอักเสบ ภาพทั้งหมดเป็นภาพจริงจากชุดข้อมูล"
    >
      <AcneTypeGrid detailed />
    </PublicPage>
  );
}
