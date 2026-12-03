import { History } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { requireAdminPage } from "@/lib/auth/guards";
import { getHistory } from "@/server/history";
import { HistoryGallery } from "@/components/history/history-gallery";

export const metadata = {
  title: "ประวัติการวิเคราะห์ทั้งหมด (All Analysis History)",
};

export default async function AdminHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    sort?: string;
    search?: string;
    date?: string;
    types?: string;
    view?: string;
  }>;
}) {
  await requireAdminPage();

  const params = await searchParams;

  const sort = params.sort || "desc";
  const search = params.search;
  const date = params.date;
  const types = params.types ? params.types.split(",") : [];

  const { items, total, typeCounts } = await getHistory({
    sort,
    search,
    date,
    types,
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        icon={History}
        title="ประวัติการวิเคราะห์ทั้งหมด (All Analysis History)"
        description="ตรวจสอบประวัติการวิเคราะห์สิวทั้งหมดของผู้ใช้งาน พร้อมรายละเอียดและผลลัพธ์ย้อนหลัง"
      />
      <HistoryGallery
        items={items}
        totalItems={total}
        currentSort={sort}
        typeCounts={typeCounts}
        isAdminView={true}
      />
    </div>
  );
}
