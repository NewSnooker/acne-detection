import { ACNE_LABELS } from "@/types/analyze";
import { cn } from "@/lib/utils";
import { ACNE_GROUPS, ACNE_TYPE_INFO } from "./content";
import { ACNE_SAMPLES } from "./acne-samples";
import { SampleImage } from "./sample-image";
import { ThaiText } from "@/components/ui/thai-text";

// การ์ดสิว 6 ชนิด แบ่งตามกลุ่มการอักเสบ — detailed = แสดงวิธีดูแลด้วย (หน้าความรู้)
export function AcneTypeGrid({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {ACNE_GROUPS.flatMap((group) =>
        group.types.map((type) => {
          const info = ACNE_TYPE_INFO[type];
          const sample = ACNE_SAMPLES[type];
          return (
            <article
              key={type}
              className="bg-card flex gap-4 overflow-hidden rounded-xl border p-4 shadow-sm"
            >
              {/* ภาพเล็กด้านซ้าย ไม่ให้ภาพกินพื้นที่ทั้งการ์ด */}
              <SampleImage
                src={sample.src}
                alt={`ตัวอย่างภาพ${ACNE_LABELS[type]}`}
                sizes="144px"
                className="h-20 w-20 shrink-0 rounded-lg sm:h-36 sm:w-36"
              />
              <div className="flex min-w-0 flex-col gap-2">
                <span
                  className={cn(
                    "self-start rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    group.badge,
                  )}
                >
                  {group.label}
                </span>
                <h3 className="text-lg">
                  {ACNE_LABELS[type]}{" "}
                  <span className="text-muted-foreground text-sm font-normal">
                    {info.en}
                  </span>
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  <ThaiText text={info.desc} />
                </p>
                {detailed && (
                  <p className="text-sm leading-relaxed">
                    <span className="block font-semibold">การดูแล</span>
                    <ThaiText text={info.care} />
                  </p>
                )}
              </div>
            </article>
          );
        }),
      )}
    </div>
  );
}
