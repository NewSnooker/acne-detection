"use client";

import { useState } from "react";
import { Users, BrainCircuit, ScanFace } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { th } from "date-fns/locale";
import { useSearchParams } from "next/navigation";
import { SeverityDonutChart } from "@/components/statistics/severity-donut-chart";
import { AcneTypesChart } from "@/components/statistics/acne-types-chart";
import { AdminTrendChart } from "@/components/statistics/admin-trend-chart";
import { AdminGrowthChart } from "@/components/statistics/admin-growth-chart";
import { DetectionResultsChart } from "@/components/statistics/detection-results-chart";
import { GlobalFilter } from "./global-filter";
import { StatCard } from "./stat-card";

interface AdminStatisticsDashboardProps {
  data: {
    overview: {
      totalUsers: number;
      totalAnalyses: number;
      totalModels: number;
    };
    dailyTrend: { date: string; count: number }[];
    growthTrend: { date: string; newUsers: number; existingUsers: number }[];
    recentAnalyses: {
      id: string;
      createdAt: Date;
      user: { name: string | null; email: string; image: string | null } | null;
    }[];
    severityDistribution: {
      MILD: number;
      MODERATE: number;
      SEVERE: number;
    };
    topAcneTypes: { type: string; count: number }[];
    topUsers: {
      name: string | null;
      email: string;
      image: string | null;
      scans: number;
    }[];
    detectionResults: {
      ACNE: number;
      CLEAR: number;
    };
  };
}

export function AdminStatisticsDashboard({
  data,
}: AdminStatisticsDashboardProps) {
  const searchParams = useSearchParams();
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const isAll = searchParams.get("all") === "true";

  let dateSuffix = "ตลอดการใช้งาน";
  if (start && end) {
    const today = new Date();
    const s = new Date(start);
    const diffDays = Math.round(
      (today.getTime() - s.getTime()) / (1000 * 3600 * 24),
    );

    if (diffDays === 0) dateSuffix = "ของวันนี้";
    else if (diffDays <= 7 && diffDays > 0) dateSuffix = "ใน 7 วันล่าสุด";
    else if (diffDays <= 30 && diffDays > 7) dateSuffix = "ใน 30 วันล่าสุด";
    else dateSuffix = "ในช่วงเวลาที่เลือก";
  } else if (!isAll) {
    dateSuffix = "ตลอดการใช้งาน"; // default
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {/* ตัวกรองช่วงเวลา (ชื่อหน้าอยู่ที่แถบบน) */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm">
          การใช้งานทั้งระบบ {dateSuffix}
        </p>
        <GlobalFilter />
      </div>

      <div className="grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Users}
          label="ผู้ใช้ใหม่"
          value={data.overview.totalUsers}
          unit="บัญชี"
        />
        <StatCard
          icon={ScanFace}
          label="การสแกนทั้งหมด"
          value={data.overview.totalAnalyses}
          unit="ครั้ง"
        />
        <StatCard
          icon={BrainCircuit}
          label="โมเดล AI"
          value={data.overview.totalModels}
          unit="โมเดล"
        />
      </div>

      {/* แถวกราฟเส้น + รายชื่อ */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-3">
        <Panel title="ผู้ใช้สะสม">
          <AdminGrowthChart data={data.growthTrend} />
        </Panel>
        <Panel title="การสแกนรายวัน">
          <AdminTrendChart data={data.dailyTrend} />
        </Panel>
        <ActivityPanel
          topUsers={data.topUsers}
          recentAnalyses={data.recentAnalyses}
        />
      </div>

      {/* กราฟวงแหวน 3 อัน ขนาดเท่ากัน */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-3">
        <Panel title="ผลการตรวจพบ">
          <DetectionResultsChart data={data.detectionResults} />
        </Panel>
        <Panel title="ระดับความรุนแรง">
          <SeverityDonutChart preAggregated={data.severityDistribution} />
        </Panel>
        <Panel title="ชนิดสิวที่พบมาก">
          <AcneTypesChart preAggregated={data.topAcneTypes} />
        </Panel>
      </div>
    </div>
  );
}

// กล่องกราฟ: หัวข้อบรรทัดเดียว กราฟยืดเต็มกล่อง (จอใหญ่สูงตามพื้นที่ที่เหลือ)
function Panel({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "bg-card flex min-h-[280px] flex-col gap-1 rounded-xl border p-4 lg:min-h-0",
        className,
      )}
    >
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}

type Props = AdminStatisticsDashboardProps["data"];

// อันดับผู้ใช้ / การวิเคราะห์ล่าสุด รวมในกล่องเดียว สลับด้วยแท็บ เลื่อนในกล่อง
function ActivityPanel({
  topUsers,
  recentAnalyses,
}: {
  topUsers: Props["topUsers"];
  recentAnalyses: Props["recentAnalyses"];
}) {
  const [tab, setTab] = useState<"top" | "recent">("top");
  const rows =
    tab === "top"
      ? topUsers.slice(0, 10).map((u, i) => ({
          key: `top-${i}`,
          image: u.image,
          name: u.name || u.email || "ผู้ใช้ไม่ระบุชื่อ",
          detail: `อันดับ ${i + 1}`,
          value: `${u.scans} ครั้ง`,
        }))
      : recentAnalyses.slice(0, 10).map((a) => ({
          key: a.id,
          image: a.user?.image ?? null,
          name: a.user?.name || a.user?.email || "ผู้ใช้ไม่ระบุชื่อ",
          detail: formatDistanceToNow(new Date(a.createdAt), {
            addSuffix: true,
            locale: th,
          }),
          value: "",
        }));

  return (
    <section className="bg-card flex min-h-[280px] flex-col gap-2 rounded-xl border p-4 lg:min-h-0">
      <div className="bg-muted flex h-8 shrink-0 rounded-lg p-0.5 text-xs">
        {(
          [
            ["top", "ใช้งานบ่อยที่สุด"],
            ["recent", "วิเคราะห์ล่าสุด"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "flex-1 cursor-pointer rounded-md transition-colors",
              tab === key
                ? "bg-card text-foreground font-medium shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <ul className="min-h-0 flex-1 scrollbar-thin space-y-1 overflow-y-auto">
        {rows.length === 0 && (
          <li className="text-muted-foreground py-8 text-center text-sm">
            ไม่มีข้อมูล
          </li>
        )}
        {rows.map((r) => (
          <li key={r.key} className="flex h-11 items-center gap-3">
            <div className="bg-muted relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
              {r.image ? (
                <Image
                  src={r.image}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              ) : (
                <div className="text-chart flex h-full w-full items-center justify-center text-xs font-bold">
                  {r.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{r.name}</p>
              <p className="text-muted-foreground truncate text-xs">
                {r.detail}
              </p>
            </div>
            {r.value && (
              <span className="text-sm font-semibold">{r.value}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
