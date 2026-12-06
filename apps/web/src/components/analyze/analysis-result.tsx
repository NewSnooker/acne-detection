import { useState } from "react";
import {
  AlertCircle,
  CircleCheck,
  ClipboardList,
  ScanSearch,
  Info,
  Lightbulb,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  AnalysisResult,
  ACNE_COLORS,
  ACNE_LABELS,
  SEVERITY_LABELS,
  ACNE_CARE_ADVICE,
} from "@/types/analyze";
import { cn } from "@/lib/utils";
import { MedicalDisclaimer } from "./medical-disclaimer";
import { explainSeverity, SeverityLevel } from "@/lib/acne-groups";

interface AnalysisResultPanelProps {
  previewUrl: string | null;
  result: AnalysisResult | null;
  loading: boolean;
  loadingText?: string;
  progress?: number;
  error: string | null;
  onAnalyze: () => void;
  onUploadNew: () => void;
  readOnly?: boolean;
  /** true = ไม่แสดงข้อควรทราบในแผงนี้ (หน้าที่วางไว้ใต้รูปแทน) */
  hideDisclaimer?: boolean;
  isModelAvailable?: boolean;
  /** ชนิดสิวที่ผู้ใช้ชี้อยู่ (ใช้ร่วมกับ ImagePreview) */
  hoveredType?: string | null;
  onHoverType?: (type: string | null) => void;
}

// กลุ่มที่มีผลต่อการประเมิน: พื้นสีอ่อน + จุดสีตามระดับ (ไม่ใช้เส้นขอบ ให้การ์ดระดับเด่นที่สุด)
const DECISIVE_STYLE: Record<SeverityLevel, string> = {
  MILD: "bg-emerald-500/10",
  MODERATE: "bg-amber-500/10",
  SEVERE: "bg-destructive/10",
};

// แถบสีซ้ายของกล่องสรุปตามระดับ
const SEVERITY_BORDER: Record<SeverityLevel, string> = {
  MILD: "border-emerald-500",
  MODERATE: "border-amber-500",
  SEVERE: "border-destructive",
};

const DECISIVE_DOT: Record<SeverityLevel, string> = {
  MILD: "bg-emerald-500",
  MODERATE: "bg-amber-500",
  SEVERE: "bg-destructive",
};

// เกณฑ์ตามเล่มข้อ 1.3.3.5 (ตรงกับ calculateSeverity)
const SEVERITY_CRITERIA: { level: SeverityLevel; text: string }[] = [
  {
    level: "MILD",
    text: "ไม่อักเสบไม่เกิน 20 จุด และอักเสบตื้นไม่เกิน 5 จุด",
  },
  { level: "MODERATE", text: "ไม่อักเสบเกิน 20 จุด หรืออักเสบตื้น 6–20 จุด" },
  {
    level: "SEVERE",
    text: "อักเสบตื้นเกิน 20 จุด หรือพบอักเสบลึกตั้งแต่ 1 จุด",
  },
];

const PHOTO_TIPS = [
  "ถ่ายหน้าตรงในที่แสงสว่างพอ",
  "ไม่ใช้ฟิลเตอร์ และไม่แต่งหน้า",
  "ให้ผิวอยู่ในโฟกัส เห็นชัด ไม่เบลอ",
];

const listContainerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const listItemVariants: Variants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 100 } },
};

export function AnalysisResultPanel({
  previewUrl,
  result,
  loading,
  loadingText = "กำลังประมวลผลด้วย AI...",
  progress = 0,
  error,
  onAnalyze,
  onUploadNew,
  readOnly = false,
  hideDisclaimer = false,
  isModelAvailable = true,
  hoveredType = null,
  onHoverType,
}: AnalysisResultPanelProps) {
  const [showCriteria, setShowCriteria] = useState(false);
  const [showFullAdvice, setShowFullAdvice] = useState(false);
  const explanation = result ? explainSeverity(result.counts) : null;
  return (
    <div className="bg-card relative overflow-hidden rounded-xl border shadow-sm">
      {/* หัวการ์ดเป็นแถบสีอ่อน ให้การ์ดไม่ขาวโล่ง */}
      <div className="bg-muted/70 flex h-12 items-center gap-2 border-b px-5">
        {result ? (
          <ClipboardList className="text-primary h-5 w-5" aria-hidden="true" />
        ) : (
          <ScanSearch className="text-primary h-5 w-5" aria-hidden="true" />
        )}
        <h2 className="text-base font-bold">
          {result ? "ผลการวิเคราะห์" : "สถานะการวิเคราะห์"}
        </h2>
      </div>
      <div className="p-5">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-destructive/10 text-destructive mb-6 flex gap-3 rounded-lg p-4"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm">{error}</p>
            </motion.div>
          )}

          {!previewUrl && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {isModelAvailable ? (
                <div className="flex flex-col gap-4">
                  <p className="text-muted-foreground text-sm">
                    อัปโหลดรูปภาพเพื่อเริ่มต้น ถ่ายตามนี้จะได้ผลแม่นขึ้น
                  </p>
                  <ul className="flex flex-col gap-2 text-sm">
                    {PHOTO_TIPS.map((tip) => (
                      <li
                        key={tip}
                        className="bg-muted/50 flex items-start gap-2 rounded-xl px-3 py-2.5"
                      >
                        <CircleCheck
                          className="text-primary mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="bg-destructive/10 text-destructive flex gap-3 rounded-lg p-4">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <p className="text-sm">ระบบยังไม่พร้อมประมวลผล</p>
                </div>
              )}
            </motion.div>
          )}

          {previewUrl && !result && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {!error && (
                <p className="text-muted-foreground mb-4 text-sm">
                  ระบบพร้อมทำการวิเคราะห์รูปภาพของคุณแล้ว
                </p>
              )}
              <motion.div className="space-y-4">
                <motion.button
                  whileTap={!loading ? { scale: 0.98 } : {}}
                  onClick={onAnalyze}
                  className={cn(
                    "relative flex h-14 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl font-bold transition-all",
                    loading
                      ? "bg-secondary text-foreground cursor-not-allowed"
                      : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm disabled:opacity-50",
                  )}
                  disabled={loading}
                >
                  {/* แถบความคืบหน้าในปุ่ม (สีทึบ ไม่ไล่เฉด) */}
                  {loading && (
                    <div
                      className="bg-primary absolute top-0 bottom-0 left-0 overflow-hidden transition-all duration-300 ease-out"
                      style={{ width: `${progress}%` }}
                    ></div>
                  )}

                  <div
                    className={cn(
                      "relative z-10 flex items-center justify-center font-medium drop-shadow-sm",
                      loading ? "text-base text-white" : "text-lg",
                    )}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin text-white/90" />
                        <span className="min-w-[140px] text-left">
                          {loadingText}
                        </span>
                        <span className="ml-1 font-bold">
                          {Math.round(progress)}%
                        </span>
                      </>
                    ) : (
                      "วิเคราะห์รูปภาพ"
                    )}
                  </div>
                </motion.button>
              </motion.div>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* 1) สรุป: ระดับ + จำนวน + เหตุผล + คำแนะนำ (แถบสีซ้ายตามระดับ) */}
              <motion.div
                initial={{ scale: 0.97, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, type: "spring" }}
                className={cn(
                  "rounded-lg border-l-4 px-4 py-3",
                  result.total === 0
                    ? "border-emerald-500 bg-emerald-500/10"
                    : cn(
                        SEVERITY_BORDER[result.severity as SeverityLevel],
                        SEVERITY_LABELS[result.severity]?.bg || "bg-muted",
                      ),
                )}
              >
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-muted-foreground text-xs">
                      ระดับความรุนแรง
                    </p>
                    <p
                      className={cn(
                        "text-2xl leading-tight font-bold",
                        result.total === 0
                          ? "text-emerald-600"
                          : SEVERITY_LABELS[result.severity]?.color ||
                              "text-primary",
                      )}
                    >
                      {result.total === 0
                        ? "ไม่พบสิว"
                        : SEVERITY_LABELS[result.severity]?.label ||
                          result.severity}
                    </p>
                  </div>
                  <p className="text-2xl leading-tight font-bold tabular-nums">
                    {result.total}
                    <span className="text-muted-foreground ml-1 text-sm font-normal">
                      จุด
                    </span>
                  </p>
                </div>
                {/* คำแนะนำการดูแลผิว อยู่ในกล่องเดียวกัน สีเดียวกัน ย่อ 3 บรรทัด */}
                {result.total > 0 && (
                  <div className="border-foreground/10 mt-3 border-t pt-2.5">
                    <h3 className="mb-0.5 flex items-center gap-1.5 text-sm font-semibold">
                      <Lightbulb
                        className="text-tip-icon h-4 w-4"
                        aria-hidden="true"
                      />
                      คำแนะนำการดูแลผิว
                    </h3>
                    <p
                      className={cn(
                        "text-muted-foreground text-sm leading-relaxed",
                        !showFullAdvice && "line-clamp-3",
                      )}
                    >
                      {ACNE_CARE_ADVICE[result.severity] ||
                        "แนะนำให้ปรึกษาแพทย์ผู้เชี่ยวชาญด้านผิวหนัง"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowFullAdvice((v) => !v)}
                      aria-expanded={showFullAdvice}
                      className="text-primary mt-0.5 cursor-pointer text-xs font-semibold underline underline-offset-2 hover:opacity-80"
                    >
                      {showFullAdvice ? "ย่อ" : "อ่านเพิ่มเติม..."}
                    </button>
                  </div>
                )}
                {result.total === 0 && (
                  <p className="text-muted-foreground mt-1 text-sm">
                    ตรวจครบทั้ง 6 ชนิด ไม่พบสิวในภาพนี้ ถ้าเห็นสิวแต่ระบบไม่พบ
                    ลองถ่ายใหม่ในที่แสงสว่าง ไม่ย้อนแสง
                  </p>
                )}
              </motion.div>

              {/* 2) แยกตามกลุ่มสิว: ตาราง 3 แถว ชนิดย่อยอยู่บรรทัดเดียว */}
              {explanation && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">แยกตามกลุ่มสิว</h3>
                    <button
                      type="button"
                      onClick={() => setShowCriteria((v) => !v)}
                      aria-expanded={showCriteria}
                      className="text-primary hover:bg-primary/5 flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs"
                    >
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      {showCriteria ? "ซ่อนเกณฑ์" : "ดูเกณฑ์ทั้งหมด"}
                    </button>
                  </div>

                  {showCriteria && (
                    <div className="overflow-hidden rounded-lg border text-xs">
                      {SEVERITY_CRITERIA.map((c, i) => (
                        <div
                          key={c.level}
                          className={cn(
                            "grid grid-cols-[4.5rem_1fr] px-3 py-1.5",
                            i > 0 && "border-t",
                          )}
                        >
                          <span
                            className={cn(
                              "font-semibold",
                              SEVERITY_LABELS[c.level].color,
                            )}
                          >
                            {SEVERITY_LABELS[c.level].label}
                          </span>
                          <span className="text-muted-foreground">
                            {c.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <motion.ul
                    variants={listContainerVariants}
                    initial="hidden"
                    animate="show"
                    className="divide-y overflow-hidden rounded-lg border"
                  >
                    <li
                      aria-hidden="true"
                      className="bg-muted/70 text-muted-foreground flex justify-between px-3 py-1.5 text-xs font-medium"
                    >
                      <span>กลุ่มสิว / ชนิดที่พบ</span>
                      <span>จำนวน</span>
                    </li>
                    {explanation.groups.map((g) => {
                      const found = g.types.filter((t) => t.count > 0);
                      const hasHovered =
                        hoveredType !== null &&
                        g.types.some((t) => t.type === hoveredType);
                      return (
                        <motion.li
                          key={g.id}
                          variants={listItemVariants}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 transition-colors [&>*]:transition-opacity",
                            g.decisive && DECISIVE_STYLE[g.level],
                            !g.decisive &&
                              (g.count === 0 ? "bg-muted/35" : "bg-card"),
                            hasHovered && !g.decisive && "bg-muted/60",
                            // จางที่เนื้อหาในแถว — opacity ของ li ถูก framer-motion ทับด้วย inline style
                            hoveredType !== null &&
                              !hasHovered &&
                              "[&>*]:opacity-45",
                            g.count === 0 && "text-muted-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "h-2 w-2 shrink-0 rounded-full",
                              g.decisive
                                ? DECISIVE_DOT[g.level]
                                : "bg-muted-foreground/30",
                            )}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{g.name}</p>
                            <p className="text-muted-foreground flex flex-wrap gap-x-2.5 text-xs">
                              {found.length > 0
                                ? found.map((t) => (
                                    <span
                                      key={t.type}
                                      onPointerEnter={() =>
                                        onHoverType?.(t.type)
                                      }
                                      onPointerLeave={() => onHoverType?.(null)}
                                      className={cn(
                                        "inline-flex cursor-default items-center gap-1 transition-opacity",
                                        hasHovered &&
                                          hoveredType !== t.type &&
                                          "opacity-45",
                                      )}
                                    >
                                      <span
                                        className="h-1.5 w-1.5 rounded-full"
                                        style={{
                                          backgroundColor:
                                            ACNE_COLORS[t.type] || "#3b82f6",
                                        }}
                                        aria-hidden="true"
                                      />
                                      {ACNE_LABELS[t.type] ?? t.type}{" "}
                                      <span className="text-foreground font-semibold tabular-nums">
                                        {t.count}
                                      </span>
                                    </span>
                                  ))
                                : g.types
                                    .map((t) => ACNE_LABELS[t.type] ?? t.type)
                                    .join(" · ")}
                            </p>
                          </div>
                          <span className="shrink-0 text-base font-bold tabular-nums">
                            {g.count}
                            <span className="text-muted-foreground ml-1 text-xs font-normal">
                              จุด
                            </span>
                          </span>
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                </div>
              )}

              {/* แสดงทุกครั้งที่มีผลวิเคราะห์ รวมถึงหน้าประวัติ */}
              {!hideDisclaimer && <MedicalDisclaimer className="mt-4" />}

              {!readOnly && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-3 pt-2"
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onUploadNew}
                    className="border-primary text-primary hover:bg-primary/5 h-10 w-full cursor-pointer rounded-xl border-2 font-bold shadow-sm transition-colors"
                  >
                    อัปโหลดรูปภาพใหม่
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
