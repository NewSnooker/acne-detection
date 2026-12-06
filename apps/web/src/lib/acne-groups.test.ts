import { describe, expect, it } from "vitest";
import { calculateSeverity } from "@/server/analyze";
import { explainSeverity, groupOfType, matchesBoxFilter } from "./acne-groups";

describe("explainSeverity", () => {
  it("ระดับตรงกับ calculateSeverity ทุกกรณี", () => {
    const values = [0, 1, 5, 6, 20, 21, 30];
    for (const non of values)
      for (const shallow of values)
        for (const deep of [0, 1, 3]) {
          const counts = { blackhead: non, papule: shallow, cyst: deep };
          expect(explainSeverity(counts).level).toBe(calculateSeverity(counts));
        }
  });

  it("อักเสบลึกเป็นเหตุผลและขึ้นก่อน", () => {
    const r = explainSeverity({ cyst: 1, papule: 4, pustule: 3 });
    expect(r.level).toBe("SEVERE");
    expect(r.reason).toBe("เพราะพบสิวอักเสบลึก 1 จุด (ตั้งแต่ 1 จุด = รุนแรง)");
    expect(r.groups.map((g) => g.id)).toEqual(["deep", "shallow", "non"]);
    expect(r.groups[0].decisive).toBe(true);
    expect(r.groups[1].decisive).toBe(false);
  });

  it("กลุ่มที่พบขึ้นก่อนกลุ่มที่เป็น 0", () => {
    const r = explainSeverity({ papule: 7, blackhead: 2 });
    expect(r.level).toBe("MODERATE");
    expect(r.groups.map((g) => g.id)).toEqual(["shallow", "non", "deep"]);
  });

  it("หลายกลุ่มเป็นเหตุผลพร้อมกัน", () => {
    const r = explainSeverity({ blackhead: 25, papule: 8 });
    expect(r.level).toBe("MODERATE");
    expect(r.reason).toContain(" และ");
    expect(r.groups.filter((g) => g.decisive)).toHaveLength(2);
  });

  it("ระดับเล็กน้อย: ไฮไลต์กลุ่มที่พบสิว", () => {
    const r = explainSeverity({ pustule: 2 });
    expect(r.level).toBe("MILD");
    expect(r.groups.filter((g) => g.decisive).map((g) => g.id)).toEqual([
      "shallow",
    ]);
  });

  it("ไม่พบสิว: ไม่มีกลุ่มที่ไฮไลต์", () => {
    expect(explainSeverity({}).groups.some((g) => g.decisive)).toBe(false);
  });
});

describe("groupOfType", () => {
  it("คืนกลุ่มของแต่ละชนิด", () => {
    expect(groupOfType("cyst")).toBe("deep");
    expect(groupOfType("pustule")).toBe("shallow");
    expect(groupOfType("whitehead")).toBe("non");
    expect(groupOfType("unknown")).toBeNull();
  });
});

describe("matchesBoxFilter", () => {
  it("ไม่ได้ชี้อะไร = ตรงทุกชนิด", () => {
    expect(matchesBoxFilter(null, "cyst")).toBe(true);
  });
  it("ชี้ชนิด = ตรงเฉพาะชนิดนั้น", () => {
    const f = { kind: "type", type: "papule" } as const;
    expect(matchesBoxFilter(f, "papule")).toBe(true);
    expect(matchesBoxFilter(f, "pustule")).toBe(false);
  });
  it("ชี้กลุ่ม = ตรงทุกชนิดในกลุ่ม", () => {
    const f = { kind: "group", group: "shallow" } as const;
    expect(matchesBoxFilter(f, "papule")).toBe(true);
    expect(matchesBoxFilter(f, "pustule")).toBe(true);
    expect(matchesBoxFilter(f, "cyst")).toBe(false);
  });
});
