"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useState, useMemo } from "react";
import { subDays, startOfDay, endOfDay, format, startOfMonth } from "date-fns";
import { useSearchParams } from "next/navigation";
import { PersonalStatsChart } from "./personal-stats-chart";
import { SeverityDonutChart } from "./severity-donut-chart";
import { AcneTypesChart } from "./acne-types-chart";
import { PageHeader } from "@/components/layout/page-header";
import { GlobalFilter } from "./global-filter";
import { StatCard } from "./stat-card";
import { ScanFace, Sparkles, Activity } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { SEVERITY_LABELS } from "@/types/analyze";

interface AnalysisData {
  createdAt: Date;
  total: number;
  severity: string;
  counts: Prisma.JsonValue;
}

interface StatisticsDashboardProps {
  data: AnalysisData[];
}

export function StatisticsDashboard({ data }: StatisticsDashboardProps) {
  const searchParams = useSearchParams();
  const startStr = searchParams.get("start");
  const endStr = searchParams.get("end");
  const isAll = searchParams.get("all") === "true";

  const [activeTab, setActiveTab] = useState<"severity" | "types">("severity");

  const filteredData = useMemo(() => {
    if (data.length === 0) return [];

    let start: Date | null = null;
    let end: Date | null = null;

    if (startStr && endStr) {
      start = startOfDay(new Date(startStr));
      end = endOfDay(new Date(endStr));

      // If "Today" (single day) is selected, expand start date by 1 day to show a trend line from yesterday
      if (startStr === endStr) {
        start = subDays(start, 1);
      }
    } else if (!isAll) {
      const now = new Date();
      end = endOfDay(now);
      start = startOfMonth(now);
    }

    if (!start && !end) return data;

    return data.filter((item) => {
      const itemDate = new Date(item.createdAt);
      if (start && itemDate < start) return false;
      if (end && itemDate > end) return false;
      return true;
    });
  }, [data, startStr, endStr, isAll]);

  // Aggregate user data by day to create a continuous padded trend line, exactly like the Admin chart.
  const paddedDailyData = useMemo(() => {
    if (filteredData.length === 0 && (!startStr || !endStr)) return [];

    let start: Date | null = null;
    let end: Date | null = null;

    if (startStr && endStr) {
      start = startOfDay(new Date(startStr));
      end = endOfDay(new Date(endStr));
      if (startStr === endStr) {
        start = subDays(start, 1);
      }
    } else if (!isAll) {
      const now = new Date();
      end = endOfDay(now);
      start = startOfMonth(now);
    }

    if (!start || !end) return filteredData; // Fallback for All Time

    const dailyMap = new Map<string, number>();
    const curr = new Date(start);
    const maxDays = 365; // safety limit
    let days = 0;
    while (curr <= end && days < maxDays) {
      dailyMap.set(format(curr, "yyyy-MM-dd"), 0);
      curr.setDate(curr.getDate() + 1);
      days++;
    }

    const dayCounts = new Map<string, { sum: number; count: number }>();
    filteredData.forEach((item) => {
      const key = format(new Date(item.createdAt), "yyyy-MM-dd");
      if (dailyMap.has(key)) {
        if (!dayCounts.has(key)) dayCounts.set(key, { sum: 0, count: 0 });
        const stats = dayCounts.get(key)!;
        stats.sum += item.total;
        stats.count++;
      }
    });

    const result: AnalysisData[] = [];
    dailyMap.forEach((_, key) => {
      const stats = dayCounts.get(key);
      // Use average acne count if multiple scans in a day, or 0 if none
      const avg = stats ? Math.round(stats.sum / stats.count) : 0;
      result.push({
        createdAt: new Date(key), // timestamp for that day
        total: avg,
        severity: "",
        counts: {},
      });
    });

    return result;
  }, [filteredData, startStr, endStr, isAll]);

  // Calculate summary metrics based on filteredData
  const totalScans = filteredData.length;

  const severityCounts = { MILD: 0, MODERATE: 0, SEVERE: 0 };

  filteredData.forEach((item) => {
    if (
      item.severity &&
      severityCounts[item.severity as keyof typeof severityCounts] !== undefined
    ) {
      severityCounts[item.severity as keyof typeof severityCounts]++;
    }
  });

  const clearSkinCount = filteredData.filter((item) => item.total === 0).length;

  // Find most frequent severity
  let mostFrequentSeverity = "ไม่พบ";
  let maxCount = 0;
  let severityColor = "text-muted-foreground";

  if (totalScans > 0) {
    if (severityCounts.SEVERE > maxCount) {
      maxCount = severityCounts.SEVERE;
      mostFrequentSeverity = SEVERITY_LABELS.SEVERE.label;
      severityColor = SEVERITY_LABELS.SEVERE.color;
    }
    if (severityCounts.MODERATE > maxCount) {
      maxCount = severityCounts.MODERATE;
      mostFrequentSeverity = SEVERITY_LABELS.MODERATE.label;
      severityColor = SEVERITY_LABELS.MODERATE.color;
    }
    if (severityCounts.MILD > maxCount) {
      maxCount = severityCounts.MILD;
      mostFrequentSeverity = SEVERITY_LABELS.MILD.label;
      severityColor = SEVERITY_LABELS.MILD.color;
    }
    if (maxCount === 0) {
      mostFrequentSeverity = "ไม่พบ";
      severityColor = "text-emerald-500";
    }
  }

  // Generate date suffix for subtexts
  let dateSuffix = "ตลอดการใช้งาน";
  if (startStr && endStr) {
    const today = new Date();
    const s = new Date(startStr);
    const diffDays = Math.round(
      (today.getTime() - s.getTime()) / (1000 * 3600 * 24),
    );

    if (diffDays === 0) dateSuffix = "ของวันนี้";
    else if (diffDays <= 7 && diffDays > 0) dateSuffix = "ใน 7 วันล่าสุด";
    else dateSuffix = "ในช่วงเวลาที่เลือก";
  } else if (!isAll) {
    dateSuffix = "ในเดือนนี้"; // default
  }

  const hasData = filteredData.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <PageHeader
        icon={Activity}
        title="ภาพรวมของฉัน (My Overview)"
        description="แสดงภาพรวมผลการวิเคราะห์สิว สถิติการใช้งาน และข้อมูลสรุปของคุณ"
      >
        <GlobalFilter />
      </PageHeader>

      {/* การ์ดสรุป */}
      <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
        <StatCard
          icon={ScanFace}
          label="การสแกนทั้งหมด"
          value={totalScans}
          unit="ครั้ง"
        />
        <StatCard
          icon={Sparkles}
          label="ครั้งที่ไม่พบสิว"
          value={clearSkinCount}
          unit="ครั้ง"
        />
        <StatCard
          icon={Activity}
          label="ระดับความรุนแรงที่พบบ่อย"
          value={mostFrequentSeverity}
          valueClassName={severityColor}
        />
      </div>

      {/* กราฟ: ยืดเต็มพื้นที่ที่เหลือบนจอใหญ่ หน้าไม่ต้องเลื่อน */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-3">
        <section className="bg-card flex min-h-[320px] flex-col gap-2 rounded-xl border p-4 lg:col-span-2 lg:min-h-0">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold">จำนวนสิวต่อครั้ง</h2>
            <span className="text-muted-foreground text-xs">{dateSuffix}</span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {hasData ? (
              <PersonalStatsChart data={paddedDailyData} />
            ) : (
              <EmptyState
                title="ยังไม่มีประวัติการวิเคราะห์"
                className="flex-1"
              />
            )}
          </div>
        </section>

        <section className="bg-card flex min-h-[320px] flex-col gap-2 rounded-xl border p-4 lg:min-h-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold">สัดส่วน</h2>
            {hasData && (
              <div className="bg-muted flex h-8 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  className={`cursor-pointer rounded-md px-3 transition-colors ${
                    activeTab === "severity"
                      ? "bg-card text-foreground font-medium shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setActiveTab("severity")}
                >
                  ความรุนแรง
                </button>
                <button
                  type="button"
                  className={`cursor-pointer rounded-md px-3 transition-colors ${
                    activeTab === "types"
                      ? "bg-card text-foreground font-medium shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setActiveTab("types")}
                >
                  ชนิดสิว
                </button>
              </div>
            )}
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {!hasData ? (
              <EmptyState
                title="ยังไม่มีประวัติการวิเคราะห์"
                className="flex-1"
              />
            ) : activeTab === "severity" ? (
              <SeverityDonutChart data={filteredData} />
            ) : (
              <AcneTypesChart data={filteredData} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
