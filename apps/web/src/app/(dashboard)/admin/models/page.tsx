import { getAdminModels } from "@/server/models";
import { requireAdminPage } from "@/lib/auth/guards";
import { UploadModelDialog } from "@/components/admin/upload-model-dialog";
import { ModelTable } from "./model-table";
import { maxModelUploadBytes } from "@/lib/storage/config";

export const metadata = {
  title: "จัดการโมเดล AI (AI Model Management)",
};

export default async function AdminModelsPage() {
  await requireAdminPage();
  const models = await getAdminModels();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          อัปโหลดและเลือกโมเดลที่ใช้ตรวจจับสิว (ใช้งานได้ทีละ 1 โมเดล)
        </p>
        <UploadModelDialog maxUploadBytes={maxModelUploadBytes()} />
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <ModelTable models={models} />
      </div>
    </div>
  );
}
