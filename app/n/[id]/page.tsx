import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/ArticleBody";
import Nav from "@/components/Nav";
import ViewCounter from "@/components/ViewCounter";
import { currentStudent, isTeacher } from "@/lib/auth";
import { findStage, getStudent, getSubmission, isPublic, stagesForSubmission } from "@/lib/data";
import { UUID_RE } from "@/lib/repo";
import { formatUB } from "@/lib/stages";
import { paragraphs, wordCount } from "@/lib/textTools";
import { publicName } from "@/lib/names";

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!UUID_RE.test(id)) return null;
  const sub = await getSubmission(id);
  if (!sub || !isPublic(sub, findStage(await stagesForSubmission(sub), sub.stage_id))) return null;
  return { sub, author: await getStudent(sub.student_id) };
}

export async function generateMetadata({ params }: Props) {
  const data = await load((await params).id);
  if (!data) return { title: "Олдсонгүй" };
  return {
    title: `${data.sub.title} · 8А Нийтлэл`,
    description: paragraphs(data.sub.body)[0]?.slice(0, 160),
  };
}

export default async function ArticlePage({ params }: Props) {
  const data = await load((await params).id);
  if (!data) notFound();
  const { sub, author } = data;
  const [teacher, student] = await Promise.all([isTeacher(), currentStudent()]);
  const name = publicName(author?.name ?? "", sub.author_display);
  const words = wordCount(sub.body);
  const minutes = Math.max(1, Math.round(words / 150)); // уншихад зарцуулах хугацаа

  return (
    <div className="pb-24">
      <Nav teacher={teacher} studentName={student?.name} />
      <ViewCounter id={sub.id} />

      <article className="mx-auto max-w-[44rem] px-5">
        {/* Гарчгийн хэсэг */}
        <header className="pt-4 text-center">
          <p className="font-display text-[11px] font-bold tracking-[0.25em] text-violet-600">8А АНГИ · НИЙТЛЭЛ</p>
          <h1 className="mt-4 font-display text-[1.75rem] font-bold leading-tight text-[#17132b] sm:text-[2.6rem]">{sub.title}</h1>
          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 font-display font-bold text-white">
              {name.replace(/[^\p{L}]/gu, "").charAt(0) || "8"}
            </span>
            <span className="text-left">
              <span className="block font-semibold text-slate-800">{name}</span>
              <span className="block text-xs text-slate-500">
                {formatUB(sub.updated_at, false)} · {words} үг · {minutes} мин уншина
              </span>
            </span>
          </div>
          <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-violet-300 to-transparent" />
        </header>

        {/* Бичвэр: догол мөр бүр тод харагдана */}
        <ArticleBody body={sub.body} format={sub.format} className="drop-cap mt-8" />

        {/* Төгсгөл */}
        <div className="mt-12 border-t border-slate-200 pt-5 text-sm text-slate-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>👀 {sub.view_count} уншсан</span>
            <span className="text-slate-300">·</span>
            <span>Ноорогоос эцсийн бүтээл хүртэл шат дараалан бичсэн, багшийн шалгасан бүтээл</span>
          </div>
          <Link href="/" className="mt-4 inline-block font-semibold text-violet-700 hover:underline">
            ← Бусад нийтлэлүүд
          </Link>
        </div>
      </article>
    </div>
  );
}
