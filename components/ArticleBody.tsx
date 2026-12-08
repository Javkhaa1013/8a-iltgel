import { paragraphs } from "@/lib/textTools";

// Нийтлэлийн бичвэрийг догол мөр болгон харуулна.
// Хоосон мөрөөр (эсвэл шинэ мөрөөр) салгасан хэсэг бүр = шинэ догол мөр.
// Яриа (— ...) ба гарчиг шиг богино мөрийг тусад нь ялгаж үзүүлнэ.
export default function ArticleBody({ body, className = "" }: { body: string; className?: string }) {
  const parts = paragraphs(body);
  if (!parts.length) return null;
  return (
    <div className={`article-prose ${className}`}>
      {parts.map((p, i) => (
        <p key={i} className={p.startsWith("—") || p.startsWith("-") ? "dialogue" : undefined}>
          {p}
        </p>
      ))}
    </div>
  );
}
