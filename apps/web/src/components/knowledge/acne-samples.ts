// ภาพสิว 6 ชนิดครอปจากชุดข้อมูล "acne" (Roboflow, CC BY 4.0) ไม่มีลายน้ำ — แสดงเป็นภาพเปล่า ไม่มีกรอบ
// ภาพ hero เป็นภาพวาดประกอบ (ไม่ใช่คนจริง) — ค่ากรอบเป็นร้อยละของกรอบแสดงผล 4:3 (ภาพจัตุรัสถูกตัดบน-ล่างข้างละ 12.5%)

export type SampleBox = {
  cls: string;
  /** ตำแหน่งป้ายชื่อ — ค่าเริ่มต้นอยู่เหนือกรอบ ใช้ "left" เมื่อกรอบอยู่ชิดกันจนป้ายทับกัน */
  labelSide?: "top" | "left";
  x: number;
  y: number;
  w: number;
  h: number;
};

export const ACNE_SAMPLES: Record<string, { src: string; boxes: SampleBox[] }> =
  {
    blackhead: { src: "/landing/blackhead.jpg", boxes: [] },
    whitehead: { src: "/landing/whitehead.jpg", boxes: [] },
    papule: { src: "/landing/papule.jpg", boxes: [] },
    pustule: { src: "/landing/pustule.jpg", boxes: [] },
    nodule: { src: "/landing/nodule.jpg", boxes: [] },
    cyst: { src: "/landing/cyst.jpg", boxes: [] },
    hero: {
      src: "/landing/hero.webp",
      boxes: [
        { cls: "blackhead", x: 33.4, y: 10.3, w: 3.0, h: 4.0 },
        { cls: "cyst", x: 46.2, y: 14.8, w: 5.4, h: 7.2 },
        { cls: "papule", x: 27.9, y: 48.5, w: 2.6, h: 3.5, labelSide: "left" },
        { cls: "papule", x: 29.1, y: 54.1, w: 3.6, h: 4.8, labelSide: "left" },
        { cls: "papule", x: 27.9, y: 60.9, w: 2.6, h: 3.5, labelSide: "left" },
        { cls: "pustule", x: 69.7, y: 49.2, w: 4.1, h: 5.5 },
        { cls: "nodule", x: 67.0, y: 64.1, w: 6.9, h: 9.2 },
        { cls: "whitehead", x: 45.2, y: 88.5, w: 2.6, h: 3.5 },
      ],
    },
  };
