import { Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { requireAdminPage } from "@/lib/auth/guards";
import { getAllUsers } from "@/server/users";
import { UserTable } from "./user-table";

export const metadata = {
  title: "จัดการผู้ใช้งาน (User Management)",
};

export default async function AdminUsersPage() {
  const session = await requireAdminPage();

  const users = await getAllUsers();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        icon={Users}
        title="จัดการผู้ใช้งาน (User Management)"
        description="จัดการข้อมูลผู้ใช้งาน สิทธิ์การเข้าถึง และสถานะบัญชีภายในระบบ"
      />
      <div className="flex min-h-0 flex-1 flex-col">
        <UserTable users={users} currentUserId={session.user.id} />
      </div>
    </div>
  );
}
