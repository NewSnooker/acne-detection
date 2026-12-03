import { BrainCircuit } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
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
      <PageHeader
        icon={BrainCircuit}
        title="จัดการโมเดล AI (AI Model Management)"
        description="อัปโหลด จัดการ และกำหนดโมเดล AI ที่ใช้สำหรับตรวจจับและจำแนกชนิดสิว"
      >
        <UploadModelDialog maxUploadBytes={maxModelUploadBytes()} />
      </PageHeader>

      <div className="flex min-h-0 flex-1 flex-col">
        <ModelTable models={models} />
      </div>
    </div>
  );
}
