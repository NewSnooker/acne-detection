import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "สมัครสมาชิก" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-1 text-center text-xl font-semibold">สมัครสมาชิก</h1>
      <p className="text-muted-foreground mb-6 text-center text-sm">
        สร้างบัญชีใหม่เพื่อเข้าใช้งานระบบ
      </p>

      <RegisterForm />
    </>
  );
}
