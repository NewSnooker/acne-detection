import { cn } from "@/lib/utils";
import { MedicalDisclaimer } from "@/components/analyze/medical-disclaimer";
import { StartCta } from "./start-cta";

// หัวข้อย่อยในหน้าสาธารณะ
export function SectionHeading({
  eyebrow,
  title,
  desc,
  as: Tag = "h2",
  center = false,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  as?: "h1" | "h2";
  center?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-2",
        center && "mx-auto items-center text-center",
      )}
    >
      <span className="text-primary text-sm font-semibold">{eyebrow}</span>
      <Tag
        className={cn(
          Tag === "h1"
            ? "text-3xl font-extrabold md:text-5xl"
            : "text-3xl md:text-4xl",
        )}
      >
        {title}
      </Tag>
      {desc && <p className="text-muted-foreground text-lg">{desc}</p>}
    </div>
  );
}

// โครงหน้าเมนูสาธารณะ: หัวหน้า → เนื้อหา → คำเตือนทางการแพทย์ + ปุ่มเริ่มวิเคราะห์
export function PublicPage({
  eyebrow,
  title,
  desc,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <>
      <section className="bg-card border-b">
        <div className="mx-auto max-w-6xl px-4 py-10 md:py-12">
          <SectionHeading as="h1" eyebrow={eyebrow} title={title} desc={desc} />
        </div>
      </section>
      <div
        className={cn(
          "mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12 md:py-16",
          className,
        )}
      >
        {children}
      </div>
      <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-16">
        <MedicalDisclaimer className="text-sm" />
        <StartCta
          title="พร้อมรู้จักผิวของคุณหรือยัง"
          desc="อัปโหลดรูปแรกแล้วดูผลได้ทันที พร้อมเก็บประวัติไว้เทียบผลการดูแล"
        />
      </section>
    </>
  );
}
