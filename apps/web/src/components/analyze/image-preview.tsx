import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { MissingImage } from "@/components/ui/missing-image";
import { ImageIcon, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnalysisResult, ACNE_COLORS, ACNE_LABELS } from "@/types/analyze";
import { BoxFilter, matchesBoxFilter } from "@/lib/acne-groups";

const LIGHT_LABEL_TYPES = new Set(["whitehead", "pustule"]);

interface ImagePreviewProps {
  previewUrl: string;
  result: AnalysisResult | null;
  loading: boolean;
  onChangeImage?: () => void;
  readOnly?: boolean;
  // true = กรอบพอดีกับรูป ไม่จองความสูงขั้นต่ำ (ใช้ใน popup ประวัติ)
  fit?: boolean;
  /** ชนิดหรือกลุ่มที่ผู้ใช้ชี้อยู่ — กรอบที่ไม่ตรงจะจางลง */
  boxFilter?: BoxFilter | null;
  /** ชี้ที่กรอบในรูปหรือชนิดในแถบสีกรอบ → แจ้งชนิดนั้น (null = ไม่ได้ชี้อะไร) */
  onBoxFilter?: (filter: BoxFilter | null) => void;
  /** แสดง % ความมั่นใจต่อท้ายชื่อบนกรอบ — ใช้เฉพาะมุมมองแอดมิน */
  showConfidence?: boolean;
}

export function ImagePreview({
  previewUrl,
  result,
  loading,
  onChangeImage,
  readOnly = false,
  fit = false,
  boxFilter = null,
  onBoxFilter,
  showConfidence = false,
}: ImagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // รูปโหลดไม่ได้ (ไฟล์หาย) — แสดงภาพแทนแทนกรอบว่าง
  const [broken, setBroken] = useState(false);

  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);

  // โหลดรูปครั้งเดียวต่อรูป แล้วค่อยวาดกรอบใหม่ทุกครั้งที่ชนิดที่ชี้เปลี่ยน
  useEffect(() => {
    if (!result || !previewUrl) return;
    let cancelled = false;
    const image = new window.Image();
    image.onerror = () => {
      if (!cancelled) setBroken(true);
    };
    image.onload = () => {
      if (cancelled) return;
      setBroken(false);
      setLoadedImage(image);
    };
    image.src = previewUrl;
    return () => {
      cancelled = true;
    };
  }, [result, previewUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!result || !loadedImage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = loadedImage.naturalWidth;
    canvas.height = loadedImage.naturalHeight;
    ctx.drawImage(loadedImage, 0, 0);

    const baseLine = Math.max(2, loadedImage.naturalWidth / 300);
    const fontSize = Math.max(11, loadedImage.naturalWidth / 70);
    const fontFamily = getComputedStyle(document.body).fontFamily;

    result.detections.forEach((det) => {
      const { x1, y1, x2, y2 } = det.bbox;
      const color = ACNE_COLORS[det.type] || "#3b82f6";
      const matched = matchesBoxFilter(boxFilter, det.type);
      const dimmed = boxFilter !== null && !matched;
      const emphasized = boxFilter !== null && matched;

      ctx.globalAlpha = dimmed ? 0.15 : 1;
      ctx.strokeStyle = color;
      ctx.lineWidth = emphasized ? baseLine * 1.6 : baseLine;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      // ป้ายชื่อชนิดสิวภาษาไทย ใช้ฟอนต์เดียวกับหน้าเว็บ (มีฟอนต์ไทย)
      ctx.font = `600 ${fontSize}px ${fontFamily}`;
      ctx.textBaseline = "middle";
      // ผู้ใช้ไม่เห็น % ความมั่นใจ (ทำให้กังวลโดยไม่จำเป็น) แอดมินเปิดดูได้
      const label = ACNE_LABELS[det.type] ?? det.type;
      const text = showConfidence
        ? `${label} ${Math.round(det.confidence * 100)}%`
        : label;
      const padX = fontSize * 0.4;
      const labelH = fontSize * 1.5;
      const textWidth = ctx.measureText(text).width;
      // ป้ายอยู่เหนือกรอบ ถ้าชิดขอบบนให้ย้ายเข้าไปในกรอบแทน
      const labelY = y1 - labelH >= 0 ? y1 - labelH : y1;
      ctx.fillStyle = color;
      ctx.fillRect(x1, labelY, textWidth + padX * 2, labelH);

      // สีอ่อน (สิวหัวขาว, หัวหนอง) ใช้ตัวอักษรเข้มจึงจะอ่านออก
      ctx.fillStyle = LIGHT_LABEL_TYPES.has(det.type) ? "#0f172a" : "#ffffff";
      ctx.fillText(text, x1 + padX, labelY + labelH / 2);
    });
    ctx.globalAlpha = 1;
  }, [result, loadedImage, boxFilter, showConfidence]);

  // แปลงตำแหน่งเมาส์เป็นพิกัดบนรูป (canvas ใช้ object-contain + padding) แล้วหากรอบที่ชี้อยู่
  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!onBoxFilter || !result || !loadedImage) return;
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const style = getComputedStyle(canvas);
    const padL = parseFloat(style.paddingLeft);
    const padT = parseFloat(style.paddingTop);
    const boxW = rect.width - padL - parseFloat(style.paddingRight);
    const boxH = rect.height - padT - parseFloat(style.paddingBottom);
    const imgW = loadedImage.naturalWidth;
    const imgH = loadedImage.naturalHeight;
    const scale = Math.min(boxW / imgW, boxH / imgH);
    const x =
      (e.clientX - rect.left - padL - (boxW - imgW * scale) / 2) / scale;
    const y = (e.clientY - rect.top - padT - (boxH - imgH * scale) / 2) / scale;

    // กรอบเล็กสุดที่ครอบจุดนั้น (กรอบซ้อนกันให้เลือกตัวที่เจาะจงที่สุด)
    let hit: string | null = null;
    let hitArea = Infinity;
    for (const det of result.detections) {
      const { x1, y1, x2, y2 } = det.bbox;
      const area = (x2 - x1) * (y2 - y1);
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2 && area < hitArea) {
        hit = det.type;
        hitArea = area;
      }
    }
    const current = boxFilter?.kind === "type" ? boxFilter.type : null;
    if (hit !== current) onBoxFilter(hit ? { kind: "type", type: hit } : null);
  };

  const imageArea = (
    <div
      className={cn(
        "group relative flex h-auto items-center justify-center overflow-hidden",
        fit
          ? "bg-card mx-auto w-fit max-w-full rounded-xl border"
          : "bg-muted/50 min-h-[250px] w-full",
      )}
    >
      {broken ? (
        <MissingImage className="aspect-[4/3] w-[40rem] max-w-full" />
      ) : !result ? (
        <div className="relative flex h-full w-full justify-center p-2">
          {/* กรอบรอบรูปพอดีตัวรูป เพื่อให้เอฟเฟกต์สแกนทับเฉพาะรูป */}
          <div className="relative">
            <Image
              src={previewUrl}
              alt="Preview"
              className="block h-auto max-h-[300px] w-auto max-w-full object-contain lg:max-h-[calc(100dvh-25rem)]"
              width={500}
              height={500}
            />
            {loading && <ScanOverlay />}
          </div>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => onBoxFilter?.(null)}
          className="h-full max-h-[300px] w-full object-contain p-2 lg:max-h-[calc(100dvh-25rem)]"
        />
      )}
    </div>
  );

  // popup ประวัติใช้แค่ตัวรูป ไม่มีหัวการ์ด
  if (fit) return imageArea;

  // ชนิดสิวที่พบ เรียงตามจำนวน — ใช้เป็นคำอธิบายสีกรอบใต้รูป
  const foundTypes = result
    ? Object.entries(result.counts)
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1])
    : [];

  return (
    <div className="bg-card overflow-hidden rounded-xl border shadow-sm">
      {/* หัวการ์ดแบบเดียวกับแผงผลวิเคราะห์ */}
      <div className="bg-muted/70 flex h-12 items-center gap-2 border-b px-5">
        <ImageIcon className="text-primary h-5 w-5" aria-hidden="true" />
        <h2 className="flex-1 text-base font-bold">
          {result ? "ภาพที่วิเคราะห์" : "ภาพที่อัปโหลด"}
        </h2>
        {!loading && !readOnly && (
          <button
            type="button"
            onClick={onChangeImage}
            className="bg-card hover:bg-muted flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            เปลี่ยนรูป
          </button>
        )}
      </div>
      {imageArea}
      {result && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-5 py-2.5 text-xs">
          {foundTypes.length > 0 ? (
            <>
              <span className="text-muted-foreground">สีกรอบ</span>
              {foundTypes.map(([type, n]) => (
                <span
                  key={type}
                  onPointerEnter={() => onBoxFilter?.({ kind: "type", type })}
                  onPointerLeave={() => onBoxFilter?.(null)}
                  className={cn(
                    "inline-flex cursor-default items-center gap-1.5 transition-opacity",
                    !matchesBoxFilter(boxFilter, type) && "opacity-45",
                  )}
                >
                  <span
                    className="h-3 w-3 rounded-sm border-2"
                    style={{ borderColor: ACNE_COLORS[type] || "#3b82f6" }}
                    aria-hidden="true"
                  />
                  {ACNE_LABELS[type] ?? type}
                  <span className="font-semibold tabular-nums">{n}</span>
                </span>
              ))}
              <span className="text-muted-foreground ml-auto hidden sm:inline">
                ชี้ที่กรอบหรือชนิดสิวเพื่อดูเฉพาะชนิดนั้น
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">ไม่พบกรอบสิวในภาพนี้</span>
          )}
        </div>
      )}
    </div>
  );
}

const SCAN_PINGS = [
  { x: 32, y: 30 },
  { x: 68, y: 44 },
  { x: 40, y: 62 },
  { x: 60, y: 22 },
  { x: 28, y: 52 },
  { x: 72, y: 68 },
];

const SCAN_CORNERS = [
  "top-2 left-2 border-t-[3px] border-l-[3px] rounded-tl-md",
  "top-2 right-2 border-t-[3px] border-r-[3px] rounded-tr-md",
  "bottom-2 left-2 border-b-[3px] border-l-[3px] rounded-bl-md",
  "bottom-2 right-2 border-b-[3px] border-r-[3px] rounded-br-md",
];

// เอฟเฟกต์ตอน AI กำลังวิเคราะห์: ม่านฟ้าจาง + เส้นสแกนวิ่งขึ้นลง + กรอบเล็งสี่มุม
// ถ้าผู้ใช้ตั้งลดการเคลื่อนไหว เส้นจะหยุดนิ่งกลางรูป (ดู .scan-line ใน globals.css)
function ScanOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm"
    >
      <div className="bg-chart/10 absolute inset-0" />
      {/* ตารางจุดจางๆ ให้ดูเป็นการสแกนทั้งภาพ */}
      <div className="scan-grid absolute inset-0" />
      {/* จุดวงกระเพื่อมสลับกัน (ตกแต่ง ไม่ใช่ตำแหน่งสิวจริง) */}
      {SCAN_PINGS.map((p, i) => (
        <span
          key={i}
          className="scan-ping absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            animationDelay: `${i * 0.55}s`,
          }}
        />
      ))}
      <div className="scan-line absolute inset-x-0">
        <div className="bg-chart/20 absolute inset-x-0 -top-6 h-12" />
        <div className="bg-chart absolute inset-x-0 top-0 h-0.5 shadow-[0_0_12px_2px_hsl(var(--chart))]" />
      </div>
      {SCAN_CORNERS.map((c) => (
        <span
          key={c}
          className={`scan-corner absolute h-7 w-7 border-white ${c}`}
        />
      ))}
      <span className="bg-primary/85 absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap text-white">
        <span className="scan-dot h-1.5 w-1.5 rounded-full bg-white" />
        AI กำลังสแกนผิว
      </span>
    </div>
  );
}
