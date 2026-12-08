// เมนูของหน้าสาธารณะ (ใช้ทั้ง header และ footer) — หัวข้อที่เกี่ยวกันรวมอยู่หน้าเดียวกัน
export const PUBLIC_NAV = [
  { href: "/", label: "หน้าหลัก" },
  { href: "/how-to-use", label: "วิธีใช้งาน" }, // + คำถามที่พบบ่อย (#faq)
  { href: "/knowledge", label: "ความรู้เรื่องสิว" }, // ชนิดของสิว (#types) + ดูแลผิว (#care)
  { href: "/accuracy", label: "ความแม่นยำ" }, // + เกณฑ์ความรุนแรง
] as const;
