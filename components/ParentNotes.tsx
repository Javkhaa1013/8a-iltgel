"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatUB } from "@/lib/stages";

export type NoteView = { id: string; author: string; body: string; created_at: string };

type Props = {
  studentId: string;
  childName: string;
  notes: NoteView[];
  /** Эцэг эх өөрөө үзэж байна — бичих, устгах боломжтой */
  canWrite?: boolean;
  /** Нууц холбоосоор үзэж байгаа бол токеноор эрхийг батална */
  token?: string;
  /** Хэн уншиж байна — текстийг түүнд тохируулна */
  viewer: "parent" | "student" | "teacher";
};

export default function ParentNotes({ studentId, childName, notes: initial, canWrite = false, token, viewer }: Props) {
  const router = useRouter();
  const [notes, setNotes] = useState(initial);
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function call(method: "POST" | "DELETE", payload: Record<string, unknown>) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/parent-notes", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student_id: studentId, token, ...payload }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Алдаа гарлаа");
      return false;
    }
    if (Array.isArray(data)) setNotes(data);
    router.refresh();
    return true;
  }

  const title = viewer === "parent" ? "💌 Хүүхдэдээ бичих зөвлөгөө" : "💌 Эцэг эхийн зөвлөгөө";
  const intro =
    viewer === "parent"
      ? `Тайлантай танилцсаны дараа ${childName.split(" ").at(-1)}-д хандсан зөвлөгөө, сайшаалаа бичээрэй. Таны бичсэнийг хүүхэд өөрөө болон багш харна.`
      : viewer === "student"
        ? "Эцэг эх чиний явцыг хараад бичсэн зөвлөгөө."
        : "Эцэг эх тайлантай танилцаад бичсэн зөвлөгөө. Багш зөвхөн уншина.";

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 print:ring-0">
      <h2 className="font-display font-bold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{intro}</p>

      {canWrite && (
        <div className="no-print mt-3 rounded-xl bg-violet-50/60 p-3">
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={40}
            placeholder="Хэн бичиж байна? (Ээж / Аав / Эмээ…)"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
          />
          <textarea
            value={body}
            onChange={(e) => (setBody(e.target.value), setDone(false))}
            maxLength={2000}
            placeholder="Жишээ нь: Ноорогоос эцсийн бүтээл хүртэл сайжирсан нь харагдаж байна. Өгүүлбэрээ бага зэрэг тодорхой болгож, өдөр бүр 15 минут уншвал бүр сайн болно. Бахархаж байна!"
            className="mt-2 min-h-32 w-full rounded-lg border border-slate-200 bg-white p-3 text-[15px] leading-relaxed outline-none focus:border-violet-400"
          />
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">{body.trim().length}/2000</span>
            {error && <span className="text-sm font-semibold text-rose-600">{error}</span>}
            {done && <span className="text-sm font-semibold text-emerald-600">✅ Хүүхдэд хүрлээ</span>}
            <button
              disabled={busy || body.trim().length < 2}
              onClick={async () => {
                if (await call("POST", { author, body })) {
                  setBody("");
                  setDone(true);
                }
              }}
              className="ml-auto rounded-xl bg-violet-600 px-4 py-2 font-bold text-white hover:bg-violet-700 disabled:opacity-50"
            >
              {busy ? "Илгээж байна…" : "💌 Хүүхдэдээ илгээх"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-2">
        {notes.length === 0 && (
          <p className="text-sm text-slate-400">
            {viewer === "parent" ? "Та одоохондоо зөвлөгөө бичээгүй байна." : "Одоогоор зөвлөгөө бичигдээгүй байна."}
          </p>
        )}
        {notes.map((n) => (
          <div key={n.id} className="break-inside-avoid rounded-xl bg-amber-50 p-3 text-[15px] leading-relaxed text-amber-950">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <span>👨‍👩‍👧 {n.author?.trim() || "Эцэг эх"}</span>
              <span className="font-normal text-amber-600">{formatUB(n.created_at)}</span>
              {canWrite && (
                <button
                  disabled={busy}
                  onClick={() => confirm("Энэ зөвлөгөөг устгах уу?") && call("DELETE", { id: n.id })}
                  className="no-print ml-auto rounded-lg px-2 py-0.5 font-semibold text-amber-700 hover:bg-amber-100"
                >
                  🗑 Устгах
                </button>
              )}
            </div>
            <p className="mt-1 whitespace-pre-wrap">{n.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
