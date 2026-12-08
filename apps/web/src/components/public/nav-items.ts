// เมนูของหน้าสาธารณะ (ใช้ทั้ง header และ footer) — แต่ละหัวข้อเป็นหน้าของตัวเอง
export const PUBLIC_NAV = [
  { href: "/how-to-use", label: "วิธีใช้งาน" },
  { href: "/skincare", label: "ดูแลผิว" },
  { href: "/acne-types", label: "ชนิดของสิว" },
  { href: "/accuracy", label: "ความแม่นยำ" },
  { href: "/faq", label: "คำถามที่พบบ่อย" },
] as const;

export const PUBLIC_NAV_PATHS: readonly string[] = PUBLIC_NAV.map(
  (item) => item.href,
);
