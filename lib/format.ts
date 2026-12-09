// Догол мөр бүрийн хэлбэр (Word шиг): эгнүүлэлт + догол мөрийн зай.
// Бичвэр нь энгийн текст хэвээр үлдэж, хэлбэр нь тусад нь массиваар хадгалагдана —
// ингэснээр сэтгэгдлийн байрлал (тэмдэгтийн дугаар), хуулбар шалгалт, үгийн тоо эвдрэхгүй.
//
// Код = 2 тэмдэгт: <эгнүүлэлт><догол мөр>
//   эгнүүлэлт: l=зүүн  c=төв  r=баруун  j=тэгшилсэн  -=анхны
//   догол мөр: 1=авна   0=авахгүй   -=анхны (эхний мөр авахгүй, бусад нь авна)

export type Align = "l" | "c" | "r" | "j";

export const DEFAULT_CODE = "--";
export const FORMAT_RE = /^[lcrj-][10-]?$/;
export const MAX_PARAS = 2000;

export const ALIGNS: { code: Align; label: string }[] = [
  { code: "l", label: "Зүүн талд" },
  { code: "c", label: "Голлуулах" },
  { code: "r", label: "Баруун талд" },
  { code: "j", label: "Тэгшилсэн" },
];

export function decode(code: string | undefined | null) {
  const c = typeof code === "string" ? code : "";
  const a = c[0];
  const i = c[1];
  return {
    align: a === "l" || a === "c" || a === "r" || a === "j" ? (a as Align) : null,
    indent: i === "1" ? true : i === "0" ? false : null,
  };
}

export function encode(align: Align | null, indent: boolean | null) {
  return `${align ?? "-"}${indent === null ? "-" : indent ? "1" : "0"}`;
}

/** Код бүрийг CSS класс болгоно (ArticleBody ба засварлагч хоёулаа ашиглана) */
export function classesOf(code: string | undefined | null) {
  const { align, indent } = decode(code);
  const cls: string[] = [];
  if (align) cls.push(`al-${align}`);
  if (indent !== null) cls.push(indent ? "ind-1" : "ind-0");
  return cls.join(" ");
}

/** Хэлбэрийн массивыг цэвэрлэнэ: буруу утгыг анхны хэлбэр болгоно, сүүлийн хоосныг хасна */
export function normalizeFormat(raw: unknown, count?: number): string[] {
  const arr = Array.isArray(raw) ? raw : [];
  let out = arr.slice(0, MAX_PARAS).map((v) => (typeof v === "string" && FORMAT_RE.test(v) ? (v.length === 1 ? v + "-" : v) : DEFAULT_CODE));
  if (typeof count === "number") {
    out = out.slice(0, count);
    while (out.length < count) out.push(DEFAULT_CODE);
  }
  while (out.length && out[out.length - 1] === DEFAULT_CODE) out.pop();
  return out;
}

/** Бүх догол мөр анхны хэлбэртэй юу (хадгалах шаардлагагүй) */
export const isPlain = (format: string[]) => format.every((c) => c === DEFAULT_CODE);
