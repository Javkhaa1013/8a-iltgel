import { classesOf } from "@/lib/format";
import { paragraphs } from "@/lib/textTools";

// Нийтлэлийн бичвэрийг догол мөр болгон харуулна.
// Хоосон мөрөөр (эсвэл шинэ мөрөөр) салгасан хэсэг бүр = шинэ догол мөр.
// format[i] — тухайн догол мөрийн хэлбэр (эгнүүлэлт, догол мөр); хоосон бол анхны хэлбэр.
export default function ArticleBody({ body, format = [], className = "" }: { body: string; format?: string[]; className?: string }) {
  const parts = paragraphs(body);
  if (!parts.length) return null;
  return (
    <div className={`article-prose ${className}`}>
      {parts.map((p, i) => {
        const cls = [classesOf(format[i]), (p.startsWith("—") || p.startsWith("-")) && !format[i] ? "dialogue" : ""].filter(Boolean).join(" ");
        return (
          <p key={i} className={cls || undefined}>
            {p}
          </p>
        );
      })}
    </div>
  );
}
