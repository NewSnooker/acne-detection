import { DemoVideo } from "@/components/public/demo-video";
import Link from "next/link";
import { ArrowRight, CircleCheck, ScanFace } from "lucide-react";
import { calculateSeverity } from "@/server/analyze";
import { Button } from "@/components/ui/button";
import { MedicalDisclaimer } from "@/components/analyze/medical-disclaimer";
import { SampleImage } from "@/components/knowledge/sample-image";
import { ACNE_SAMPLES } from "@/components/knowledge/acne-samples";
import { StartCta } from "@/components/public/start-cta";
import { SectionHeading } from "@/components/public/public-page";
import { Faq, HowItWorks } from "@/components/public/how-it-works";
import { HeroResult } from "@/components/public/hero-result";
import { siteConfig } from "@/config/site";

export default function HomePage() {
  // ผลตัวอย่างในภาพหลัก คำนวณจากกรอบจริงของภาพด้วยเกณฑ์เดียวกับระบบ
  const hero = ACNE_SAMPLES.hero;
  const counts: Record<string, number> = {};
  for (const b of hero.boxes) counts[b.cls] = (counts[b.cls] ?? 0) + 1;
  const severity = calculateSeverity(counts);

  return (
    <>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-6">
          <span className="bg-primary/10 text-primary self-start rounded-full px-3 py-1 text-sm font-medium">
            ประเมินผิวเบื้องต้นด้วย AI · จำแนกสิว 6 ชนิด
          </span>
          <h1 className="text-4xl leading-tight font-extrabold md:text-5xl lg:text-6xl">
            รู้จักสิวของคุณ <br />
            <span className="text-primary">ก่อนเลือกวิธีดูแล</span>
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">
            ถ่ายรูปใบหน้าแล้วอัปโหลด {siteConfig.name} จะตรวจหาและแยกชนิดสิวทั้ง
            6 แบบ บอกระดับความรุนแรง พร้อมคำแนะนำการดูแลผิว
            และเก็บประวัติไว้ติดตามผลได้
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full px-7 text-base"
            >
              <Link href="/analyze">
                อัปโหลดรูปเพื่อวิเคราะห์ <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full px-7 text-base"
            >
              <Link href="/knowledge#types">ดูสิว 6 ชนิด</Link>
            </Button>
          </div>
          <ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[
              "รองรับไฟล์ JPEG และ PNG",
              "รู้ผลภายในไม่กี่วินาที",
              "เข้าสู่ระบบด้วย Google ได้",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CircleCheck
                  className="text-primary h-4 w-4"
                  aria-hidden="true"
                />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* ตัวอย่างหน้าจอผลวิเคราะห์ */}
        <figure className="relative mx-auto w-full max-w-sm lg:mr-0">
          <div className="bg-card overflow-hidden rounded-xl border shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </span>
                <span className="text-sm font-semibold">ผลการวิเคราะห์</span>
              </div>
              <span className="bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium">
                <ScanFace className="h-3.5 w-3.5" aria-hidden="true" />
                พบสิว {hero.boxes.length} จุด
              </span>
            </div>
            <SampleImage
              src={siteConfig.hero.src}
              boxes={hero.boxes}
              alt={siteConfig.hero.alt}
              showLabels
              priority
              className="aspect-[4/3]"
            />
            <figcaption>
              <HeroResult counts={counts} severity={severity} />
            </figcaption>
          </div>
        </figure>
      </section>

      {/* วิดีโอเดโม — แสดงเมื่อตั้ง siteConfig.demoVideo */}
      {siteConfig.demoVideo && (
        <section
          id="demo"
          className="mx-auto flex max-w-6xl scroll-mt-28 flex-col gap-10 px-4 pb-16"
        >
          <SectionHeading
            eyebrow="ดูการทำงาน"
            title="วิเคราะห์จริงในไม่กี่วินาที"
            desc="ตั้งแต่อัปโหลดรูป จนได้ผลแยกชนิดสิว ระดับความรุนแรง และคำแนะนำ"
          />
          <div className="bg-card rounded-xl border p-2 shadow-sm md:p-3">
            <DemoVideo
              video={siteConfig.demoVideo}
              label="วิดีโอสาธิตการวิเคราะห์สิวด้วย AcneAI"
            />
          </div>
        </section>
      )}

      <HowItWorks />
      <Faq />

      {/* Disclaimer (ข้อ 1.4.1) + CTA */}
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
