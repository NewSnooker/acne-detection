import { describe, expect, it } from "vitest";
import { layoutLabels, type Rect } from "./label-layout";

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("layoutLabels", () => {
  it("วางป้ายเหนือกรอบเมื่อมีที่ว่าง", () => {
    const [rect] = layoutLabels(
      [{ box: { x1: 50, y1: 100, x2: 150, y2: 200 }, width: 60, height: 20 }],
      400,
      400,
    );
    expect(rect).toEqual({ x: 50, y: 80, w: 60, h: 20 });
  });

  it("กรอบชิดขอบบน ย้ายป้ายเข้าไปในกรอบ", () => {
    const [rect] = layoutLabels(
      [{ box: { x1: 10, y1: 5, x2: 120, y2: 90 }, width: 60, height: 20 }],
      400,
      400,
    );
    expect(rect.y).toBe(5);
  });

  it("กรอบซ้อนกัน ป้ายไม่ทับกัน", () => {
    const boxes = [
      { x1: 100, y1: 100, x2: 160, y2: 160 },
      { x1: 105, y1: 102, x2: 170, y2: 165 },
      { x1: 110, y1: 98, x2: 175, y2: 150 },
    ];
    const rects = layoutLabels(
      boxes.map((box) => ({ box, width: 50, height: 18 })),
      400,
      400,
    );
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++)
        expect(overlaps(rects[i], rects[j])).toBe(false);
  });

  it("ป้ายไม่ล้นขอบรูป", () => {
    const [rect] = layoutLabels(
      [{ box: { x1: 380, y1: 50, x2: 398, y2: 70 }, width: 60, height: 20 }],
      400,
      400,
    );
    expect(rect.x + rect.w).toBeLessThanOrEqual(400);
    expect(rect.x).toBeGreaterThanOrEqual(0);
  });

  it("ทับทุกตำแหน่ง ยังคืนตำแหน่งครบทุกป้าย", () => {
    const box = { x1: 0, y1: 0, x2: 30, y2: 30 };
    const rects = layoutLabels(
      Array.from({ length: 12 }, () => ({ box, width: 30, height: 15 })),
      30,
      30,
    );
    expect(rects).toHaveLength(12);
  });
});
