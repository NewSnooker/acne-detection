import { Fragment } from "react";

const NUMBER = /^\d[\d–.,%-]*$/;

/** แยกข้อความตามเว้นวรรคเป็นวลี — ตัวเลขติดกับคำหน้าและคำหลัง ("วันละ 2 ครั้ง" ไม่แยกบรรทัด) */
export function splitThaiPhrases(text: string): string[] {
  const words = text.split(" ").filter(Boolean);
  const phrases: string[] = [];
  let glueNext = false;
  for (const word of words) {
    const isNumber = NUMBER.test(word);
    if (phrases.length > 0 && (isNumber || glueNext)) {
      phrases[phrases.length - 1] += ` ${word}`;
    } else {
      phrases.push(word);
    }
    glueNext = isNumber;
  }
  return phrases;
}

// ภาษาไทยไม่เว้นวรรคระหว่างคำ เบราว์เซอร์จึงตัดบรรทัดกลางคำ (เช่น "รูขุม|ขน")
// ให้ขึ้นบรรทัดใหม่ได้เฉพาะระหว่างวลี (ตรงเว้นวรรค)
export function ThaiText({ text }: { text: string }) {
  return splitThaiPhrases(text).map((phrase, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="thai-phrase">{phrase}</span>
    </Fragment>
  ));
}
