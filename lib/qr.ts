import qrcode from "qrcode-generator";

// QR код серверт үүснэ — гадны сервис, зураг татах шаардлагагүй, зөвхөн SVG.
// Үсгийн кодчилол: ASCII (бидний QR дотор зөвхөн сайтын хаяг ба код байна).

export type Qr = { size: number; d: string };

/**
 * QR кодын модулуудыг нэг SVG зам (path) болгоно.
 * @param margin цагаан хүрээ (стандартаар 4 модуль, хэвлэхэд 2 ч хангалттай)
 */
export function qrPath(text: string, margin = 2): Qr {
  const qr = qrcode(0, "M"); // 0 — өгөгдлийн хэмжээнд тохирох хувилбарыг өөрөө сонгоно
  qr.addData(text, "Byte");
  qr.make();
  const n = qr.getModuleCount();
  const parts: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) parts.push(`M${c + margin} ${r + margin}h1v1h-1z`);
    }
  }
  return { size: n + margin * 2, d: parts.join("") };
}
