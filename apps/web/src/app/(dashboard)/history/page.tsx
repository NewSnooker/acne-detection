import { History } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { requireUserPage } from "@/lib/auth/guards";
import { getHistory } from "@/server/history";
import { HistoryGallery } from "@/components/history/history-gallery";

export const metadata = {
  title: "ประวัติการวิเคราะห์ (My Analysis History)",
};

export default async function HistoryPage({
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
  const session = await requireUserPage();

  const params = await searchParams;

  const sort = params.sort || "desc";
  const search = params.search;
  const date = params.date;
  const types = params.types ? params.types.split(",") : [];

  const { items, total, typeCounts } = await getHistory({
    userId: session.user.id,
    sort,
    search,
    date,
    types,
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        icon={History}
        title="ประวัติการวิเคราะห์ (Analysis History)"
        description="ดูประวัติการวิเคราะห์สิวที่ผ่านมา พร้อมรายละเอียดและผลลัพธ์ของแต่ละครั้ง"
      />
      <HistoryGallery
        items={items}
        totalItems={total}
        currentSort={sort}
        typeCounts={typeCounts}
      />
    </div>
  );
}
