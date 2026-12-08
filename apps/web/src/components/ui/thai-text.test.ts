import { describe, expect, it } from "vitest";
import { splitThaiPhrases } from "./thai-text";

describe("splitThaiPhrases", () => {
  it("แยกตามเว้นวรรค", () => {
    expect(splitThaiPhrases("ตุ่มนูนสีแดง กดแล้วเจ็บ")).toEqual([
      "ตุ่มนูนสีแดง",
      "กดแล้วเจ็บ",
    ]);
  });

  it("ตัวเลขติดกับคำหน้าและคำหลัง", () => {
    expect(
      splitThaiPhrases("ล้างหน้าวันละ 2 ครั้งด้วยผลิตภัณฑ์ ไม่ถูแรง"),
    ).toEqual(["ล้างหน้าวันละ 2 ครั้งด้วยผลิตภัณฑ์", "ไม่ถูแรง"]);
    expect(splitThaiPhrases("ขนาดไม่เกิน 10 MB")).toEqual([
      "ขนาดไม่เกิน 10 MB",
    ]);
  });

  it("ตัวเลขขึ้นต้นข้อความ ติดกับคำหลัง", () => {
    expect(splitThaiPhrases("7–9 ชั่วโมง ต่อวัน")).toEqual([
      "7–9 ชั่วโมง",
      "ต่อวัน",
    ]);
  });
});
