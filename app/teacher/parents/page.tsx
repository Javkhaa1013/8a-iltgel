import { headers } from "next/headers";
import { redirect } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import QrCode from "@/components/QrCode";
import { getClass } from "@/lib/data";
import { scopedStudents, teacherGuard } from "@/lib/guard";
import { ensureParentCode } from "@/lib/parent";
import { siteOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Эцэг эхийн QR картууд · 8А", robots: { index: false, follow: false } };

// Хайчилж эцэг эх бүрт өгөх QR картууд. Карт тус бүр ЗӨВХӨН тэр нэг хүүхдийн тайланг нээнэ.
export default async function ParentCardsPage() {
  const guard = await teacherGuard();
  if (!guard) redirect("/teacher");
  const [students, cls, origin] = await Promise.all([scopedStudents(guard), getClass(guard.classId), siteOrigin(await headers())]);
  const codes = await Promise.all(students.map((s) => ensureParentCode(s)));

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-xl font-bold">👨‍👩‍👧 Эцэг эхийн QR картууд — {cls?.name}</h1>
        <PrintButton />
        <p className="w-full text-sm text-slate-500">
          Хайчилж хүүхэд бүрийн эцэг эхэд өгнө (дэвтэрт нь ч хавчуулж болно). Эцэг эх QR-ыг утсаараа уншуулахад л хүүхдийнхээ явцын
          тайлан нээгдэж, доор зөвлөгөө бичих хэсэг гарна. Карт тус бүр зөвхөн <b>нэг</b> хүүхдийн тайланг нээнэ.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {students.map((s, i) => (
          <div key={s.id} className="break-inside-avoid rounded-xl border-2 border-dashed border-slate-300 p-3 text-center">
            <div className="text-[10px] font-bold tracking-widest text-violet-600">8А НИЙТЛЭЛ · ЭЦЭГ ЭХЭД</div>
            <div className="mt-0.5 font-bold">{s.name}</div>
            <div className="mt-1 grid place-items-center">
              <QrCode text={`${origin}/parent?k=${codes[i]}`} className="h-28 w-28" label={`${s.name} — эцэг эхийн QR`} />
            </div>
            <div className="mt-1 font-mono text-lg font-bold tracking-[0.15em]">{codes[i]}</div>
            <div className="break-all font-mono text-[10px] font-semibold text-violet-700">{origin.replace(/^https?:\/\//, "")}/parent</div>
            <ol className="mt-1.5 space-y-0.5 text-left text-[9.5px] leading-tight text-slate-600">
              <li>1. QR-ыг утасны камераар уншуулна</li>
              <li>2. Эсвэл дээрх хаягаар орж кодоо оруулна</li>
              <li>3. Хүүхдийнхээ явц, оноо, бүтээлийг харна</li>
              <li>4. Доор нь хүүхдэдээ зөвлөгөө бичиж болно</li>
            </ol>
            <div className="mt-1 text-[9px] text-slate-400">Кодыг зөвхөн гэр бүлдээ хадгална уу</div>
          </div>
        ))}
      </div>
    </div>
  );
}
