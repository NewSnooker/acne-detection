"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/use-mounted";
import type { Prisma } from "@prisma/client";
import { readCounts } from "@/lib/acne-counts";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import { ACNE_COLORS, ACNE_LABELS } from "@/types/analyze";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface AcneTypesChartProps {
  data?: {
    counts: Prisma.JsonValue;
    total: number;
  }[];
  preAggregated?: { type: string; count: number }[];
  clearSkinCount?: number;
}

export function AcneTypesChart({
  data = [],
  preAggregated,
  clearSkinCount: passedClearSkinCount = 0,
}: AcneTypesChartProps) {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className="relative z-0 flex h-full min-h-[220px] w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="border-primary/20 border-t-primary h-10 w-10 animate-spin rounded-full border-4" />
          <p className="text-muted-foreground animate-pulse text-sm">
            กำลังโหลดข้อมูลกราฟ...
          </p>
        </div>
      </div>
    );
  }

  const types = [
    "papule",
    "pustule",
    "nodule",
    "cyst",
    "blackhead",
    "whitehead",
  ];

  // Aggregate counts over the selected period
  const aggregatedCounts: Record<string, number> = {};
  types.forEach((t) => (aggregatedCounts[t] = 0));
  let clearSkinCount = passedClearSkinCount;

  if (preAggregated) {
    preAggregated.forEach((item) => {
      if (item.type === "no_acne") {
        clearSkinCount = item.count;
      } else if (types.includes(item.type)) {
        aggregatedCounts[item.type] = item.count;
      }
    });
  } else {
    data.forEach((item) => {
      if (item.total === 0) {
        clearSkinCount++;
      } else {
        const counts = readCounts(item.counts);
        types.forEach((type) => {
          aggregatedCounts[type] += counts[type] ?? 0;
        });
      }
    });
  }

  // Filter out types with 0 counts to keep the pie chart clean
  const activeTypes = types.filter((t) => aggregatedCounts[t] > 0);

  const series = activeTypes.map((t) => aggregatedCounts[t]);
  const labels = activeTypes.map((t) => ACNE_LABELS[t] || t);
  const colors = activeTypes.map((t) => ACNE_COLORS[t] || "#ccc");

  // Add "Clear Skin" (หน้าใส) to the pie chart if there are any
  if (clearSkinCount > 0) {
    series.push(clearSkinCount);
    labels.push(ACNE_LABELS["no_acne"] || "หน้าใสไร้สิว");
    colors.push(ACNE_COLORS["no_acne"] || "#10b981");
  }

  const isDark = resolvedTheme === "dark";

  const options: ApexOptions = {
    chart: {
      type: "donut",
      background: "transparent",
      fontFamily: "inherit",
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
        dynamicAnimation: {
          enabled: true,
          speed: 350,
        },
      },
      dropShadow: {
        enabled: false,
        color: "#000",
        top: 2,
        left: 3,
        blur: 4,
        opacity: isDark ? 0.3 : 0.1,
      },
    },
    labels: labels,
    colors: colors,
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          // ตรงกลางวงแหวน: แสดงยอดรวม และเปลี่ยนเป็นชนิดที่ชี้อยู่ตอน hover (เหมือนกราฟอื่น)
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "14px",
              fontWeight: 500,
              color: isDark ? "#9ca3af" : "#6b7280",
            },
            value: {
              show: true,
              fontSize: "24px",
              fontWeight: "bold",
              color: isDark ? "#f3f4f6" : "#111827",
              formatter: (val) => `${val} จุด`,
            },
            total: {
              show: true,
              showAlways: false,
              label: "ทั้งหมด",
              fontSize: "14px",
              color: isDark ? "#9ca3af" : "#6b7280",
              formatter: (w) =>
                `${w.globals.seriesTotals.reduce(
                  (a: number, b: number) => a + b,
                  0,
                )} จุด`,
            },
          },
        },
      },
    },
    stroke: {
      show: true,
      colors: isDark ? ["#131a23"] : ["#ffffff"],
      width: 3,
    },
    fill: {
      type: "solid",
      opacity: 1,
    },
    dataLabels: {
      enabled: true,
      formatter: (val: number) => `${val.toFixed(0)}%`,
      style: {
        fontSize: "13px",
        fontFamily: "inherit",
        fontWeight: "bold",
        colors: ["#ffffff"],
      },
      dropShadow: {
        enabled: false,
        top: 1,
        left: 1,
        blur: 1,
        opacity: 0.5,
      },
    },
    legend: {
      position: "bottom",
      height: 48,
      fontSize: "12px",
      labels: {
        colors: isDark ? "#e5e7eb" : "#374151",
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val, opts) => {
          if (!opts?.w?.globals?.labels) {
            return `${val}`;
          }
          const label = opts.w.globals.labels[opts.seriesIndex];
          if (label === ACNE_LABELS["no_acne"] || label === "หน้าใสไร้สิว") {
            return `${val} ครั้ง`;
          }
          return `${val} จุด`;
        },
      },
    },
    theme: {
      mode: isDark ? "dark" : "light",
    },
  };

  if (
    (!preAggregated && data.length === 0) ||
    (preAggregated && preAggregated.length === 0)
  ) {
    return (
      <EmptyState
        title="ยังไม่มีประวัติการวิเคราะห์"
        className="h-full min-h-[220px]"
      />
    );
  }

  if (series.length === 0) {
    return (
      <EmptyState
        title="ไม่พบข้อมูลสิวในช่วงเวลานี้"
        className="h-full min-h-[220px]"
      />
    );
  }

  return (
    <div className="relative z-0 h-full min-h-[220px] w-full flex-1">
      <div className="absolute inset-0">
        <Chart
          options={options}
          series={series}
          type="donut"
          height="100%"
          width="100%"
        />
      </div>
    </div>
  );
}
