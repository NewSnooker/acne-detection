import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { MissingImage } from "@/components/ui/missing-image";
import { ImageIcon, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnalysisResult, ACNE_COLORS, ACNE_LABELS } from "@/types/analyze";
import { AcneGroupId, groupOfType } from "@/lib/acne-groups";
import { layoutLabels } from "@/lib/label-layout";

const LIGHT_LABEL_TYPES = new Set(["whitehead", "pustule"]);

interface ImagePreviewProps {
  previewUrl: string;
  result: AnalysisResult | null;
  loading: boolean;
  onChangeImage?: () => void;
  readOnly?: boolean;
  // true = กรอบพอดีกับรูป ไม่จองความสูงขั้นต่ำ (ใช้ใน popup ประวัติ)
  fit?: boolean;
  /** กลุ่มที่ผู้ใช้ชี้อยู่ — กรอบกลุ่มอื่นจะจางลง */
  hoveredGroup?: AcneGroupId | null;
  /** ชี้ที่กรอบในรูป → แจ้งกลุ่มของกรอบนั้น (null = ไม่ได้ชี้กรอบไหน) */
  onHoverGroup?: (group: AcneGroupId | null) => void;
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
  hoveredGroup = null,
  onHoverGroup,
  showConfidence = false,
}: ImagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // รูปโหลดไม่ได้ (ไฟล์หาย) — แสดงภาพแทนแทนกรอบว่าง
  const [broken, setBroken] = useState(false);

  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);

  // โหลดรูปครั้งเดียวต่อรูป แล้วค่อยวาดกรอบใหม่ทุกครั้งที่กลุ่มที่ชี้เปลี่ยน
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

    const styleOf = (type: string) => {
      const group = groupOfType(type);
      return {
        color: ACNE_COLORS[type] || "#3b82f6",
        dimmed: hoveredGroup !== null && group !== hoveredGroup,
        emphasized: hoveredGroup !== null && group === hoveredGroup,
      };
    };

    // วาดกรอบทั้งหมดก่อน แล้วค่อยวางป้าย เพื่อไม่ให้กรอบทีหลังทับป้าย
    result.detections.forEach((det) => {
      const { x1, y1, x2, y2 } = det.bbox;
      const { color, dimmed, emphasized } = styleOf(det.type);
      ctx.globalAlpha = dimmed ? 0.15 : 1;
      ctx.strokeStyle = color;
      ctx.lineWidth = emphasized ? baseLine * 1.6 : baseLine;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    });

    // ป้ายชื่อชนิดสิวภาษาไทย ใช้ฟอนต์เดียวกับหน้าเว็บ (มีฟอนต์ไทย)
    ctx.font = `600 ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = "middle";
    const padX = fontSize * 0.4;
    const labelH = fontSize * 1.5;
    // ความมั่นใจสูงได้เลือกตำแหน่งก่อน
    const ordered = [...result.detections].sort(
      (a, b) => b.confidence - a.confidence,
    );
    const labels = ordered.map((det) => {
      // ผู้ใช้ไม่เห็น % ความมั่นใจ (ทำให้กังวลโดยไม่จำเป็น) แอดมินเปิดดูได้
      const name = ACNE_LABELS[det.type] ?? det.type;
      const text = showConfidence
        ? `${name} ${Math.round(det.confidence * 100)}%`
        : name;
      return { det, text, width: ctx.measureText(text).width + padX * 2 };
    });
    // จัดตำแหน่งป้ายไม่ให้ทับกัน (เหนือกรอบ → ในกรอบ → ใต้กรอบ)
    const positions = layoutLabels(
      labels.map(({ det, width }) => ({
        box: det.bbox,
        width,
        height: labelH,
      })),
      canvas.width,
      canvas.height,
    );
    labels.forEach(({ det, text }, i) => {
      const pos = positions[i];
      const { color, dimmed } = styleOf(det.type);
      ctx.globalAlpha = dimmed ? 0.15 : 1;
      ctx.fillStyle = color;
      ctx.fillRect(pos.x, pos.y, pos.w, pos.h);
      // สีอ่อน (สิวหัวขาว, หัวหนอง) ใช้ตัวอักษรเข้มจึงจะอ่านออก
      ctx.fillStyle = LIGHT_LABEL_TYPES.has(det.type) ? "#0f172a" : "#ffffff";
      ctx.fillText(text, pos.x + padX, pos.y + labelH / 2);
    });
    ctx.globalAlpha = 1;
  }, [result, loadedImage, hoveredGroup, showConfidence]);

  // แปลงตำแหน่งเมาส์เป็นพิกัดบนรูป (canvas ใช้ object-contain + padding) แล้วหากรอบที่ชี้อยู่
  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!onHoverGroup || !result || !loadedImage) return;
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
    let hit: AcneGroupId | null = null;
    let hitArea = Infinity;
    for (const det of result.detections) {
      const { x1, y1, x2, y2 } = det.bbox;
      const area = (x2 - x1) * (y2 - y1);
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2 && area < hitArea) {
        hit = groupOfType(det.type);
        hitArea = area;
      }
    }
    if (hit !== hoveredGroup) onHoverGroup(hit);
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
          <Image
            src={previewUrl}
            alt="Preview"
            className="h-auto max-h-[300px] w-auto max-w-full object-contain lg:max-h-[calc(100dvh-25rem)]"
            width={500}
            height={500}
          />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => onHoverGroup?.(null)}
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
                  onPointerEnter={() => onHoverGroup?.(groupOfType(type))}
                  onPointerLeave={() => onHoverGroup?.(null)}
                  className="inline-flex items-center gap-1.5"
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
                ชี้ที่กรอบหรือกลุ่มสิวเพื่อดูเฉพาะกลุ่ม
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
