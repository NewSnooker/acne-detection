import { requireUserPage } from "@/lib/auth/guards";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { environmentName } from "@/lib/storage/config";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUserPage();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar role={session.user?.role as string} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          user={{
            name: session.user?.name,
            email: session.user?.email,
            image: session.user?.image,
            role: session.user?.role as string,
          }}
          environmentName={
            session.user?.role === "ADMIN" ? environmentName() : undefined
          }
        />
        <main className="flex min-h-0 flex-1 scrollbar-thin flex-col overflow-y-auto p-4 sm:p-5">
          {children}
        </main>
      </div>
    </div>
  );
}
