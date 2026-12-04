// จัดตำแหน่งป้ายชื่อชนิดสิวบนรูปไม่ให้ทับกัน (ขอบเขตข้อ 1.3.3 ข้อ 16 "ปรับการแสดง label อัตโนมัติ")
// ลองตำแหน่งตามลำดับ: เหนือกรอบ → ในกรอบด้านบน → ใต้กรอบ → ในกรอบด้านล่าง (ชิดซ้ายก่อน แล้วชิดขวา)
// ใช้ตำแหน่งแรกที่ไม่ทับป้ายที่วางไปแล้ว ถ้าทับทุกตำแหน่งให้ใช้ตำแหน่งที่ทับน้อยที่สุด

export type Rect = { x: number; y: number; w: number; h: number };

export type LabelRequest = {
  box: { x1: number; y1: number; x2: number; y2: number };
  width: number;
  height: number;
};

const overlapArea = (a: Rect, b: Rect) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

const candidatesFor = (
  { box, width, height }: LabelRequest,
  imageWidth: number,
  imageHeight: number,
): Rect[] => {
  const left = box.x1;
  const right = box.x2 - width;
  const rows = [
    box.y1 - height, // เหนือกรอบ
    box.y1, // ในกรอบด้านบน
    box.y2, // ใต้กรอบ
    box.y2 - height, // ในกรอบด้านล่าง
  ];
  const fitsVertically = (y: number) => y >= 0 && y + height <= imageHeight;
  const rects: Rect[] = [];
  for (const y of rows.filter(fitsVertically)) {
    for (const x of [left, right]) {
      rects.push({
        x: clamp(x, 0, imageWidth - width),
        y,
        w: width,
        h: height,
      });
    }
  }
  // รูปเตี้ยกว่าป้าย — วางในกรอบด้านบนแล้วบีบให้อยู่ในรูป
  if (rects.length === 0) {
    rects.push({
      x: clamp(left, 0, imageWidth - width),
      y: clamp(box.y1, 0, imageHeight - height),
      w: width,
      h: height,
    });
  }
  return rects;
};

/** คืนตำแหน่งป้ายตามลำดับเดียวกับ labels ที่ส่งเข้ามา (ป้ายลำดับแรกได้ตำแหน่งที่ดีกว่า) */
export function layoutLabels(
  labels: LabelRequest[],
  imageWidth: number,
  imageHeight: number,
): Rect[] {
  const placed: Rect[] = [];
  return labels.map((label) => {
    const candidates = candidatesFor(label, imageWidth, imageHeight);
    let best = candidates[0];
    let bestOverlap = Infinity;
    for (const rect of candidates) {
      const overlap = placed.reduce((sum, p) => sum + overlapArea(rect, p), 0);
      if (overlap < bestOverlap) {
        best = rect;
        bestOverlap = overlap;
        if (overlap === 0) break;
      }
    }
    placed.push(best);
    return best;
  });
}
