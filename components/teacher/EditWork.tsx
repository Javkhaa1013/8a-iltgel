"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import RichEditor from "@/components/RichEditor";
import { paragraphs, wordCount } from "@/lib/textTools";

// Багш бүтээлийн үсгийн алдаа, найруулгыг засна (ялангуяа нийтлэхийн өмнөх эцсийн бүтээл).
// Сурагчийн анхны хувилбар хувилбарын түүхэнд хэвээр үлдэж, засвар хийсэн нь ил харагдана.

type Props = {
  id: string;
  title: string;
  body: string;
  format: string[];
  editedAt: string | null;
  published: boolean;
};

export default function EditWork({ id, title, body, format, editedAt, published }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const [t, setT] = useState(title);
  const [b, setB] = useState(body);
  const [f, setF] = useState(format);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const dirty = t !== title || b !== body || f.join("|") !== format.join("|");

  function cancel() {
    setT(title);
    setB(body);
    setF(format);
    setMsg(null);
    setSeed((n) => n + 1);
    setOpen(false);
  }

  async function save() {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teacher_edit: true, title: t, body: b, format: f }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: data.error || "Хадгалж чадсангүй" });
    setMsg({ ok: true, text: "✅ Засвар хадгалагдлаа" });
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return (
      <div className="no-print mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
        <button onClick={() => setOpen(true)} className="rounded-xl bg-violet-600 px-4 py-2 font-bold text-white hover:bg-violet-700">
          ✏️ Бичвэрийг засах
        </button>
        <span className="text-sm text-slate-500">
          Үсгийн алдаа, найруулгыг засч, догол мөрийг нь Word шиг хэлбэржүүлнэ.
          {published && " Нийтлэгдсэн хуудас шууд шинэчлэгдэнэ."}
        </span>
        {editedAt && <span className="ml-auto rounded-lg bg-violet-50 px-2 py-1 text-sm font-semibold text-violet-700">✏️ Засварласан</span>}
        {msg && <span className={`ml-auto text-sm font-semibold ${msg.ok ? "text-emerald-600" : "text-rose-600"}`}>{msg.text}</span>}
      </div>
    );
  }

  return (
    <div className="no-print mt-4 rounded-2xl bg-white p-4 shadow-sm ring-2 ring-violet-200 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display font-bold">✏️ Багшийн засвар</h3>
        <span className="text-sm text-slate-500">Сурагчийн анхны хувилбар түүхэнд хадгалагдана.</span>
      </div>
      <input
        value={t}
        onChange={(e) => setT(e.target.value)}
        maxLength={150}
        placeholder="Нийтлэлийн гарчиг"
        className="mt-3 w-full border-b-2 border-slate-100 pb-2 font-display text-xl font-bold outline-none focus:border-violet-400"
      />
      <RichEditor value={body} format={format} resetKey={seed} onChange={(nb, nf) => (setB(nb), setF(nf))} placeholder="Бичвэр хоосон байна" />
      <div className="mt-1 text-right text-sm text-slate-400">
        {wordCount(b)} үг · {paragraphs(b).length} догол мөр
      </div>
      {msg && <p className={`mt-2 text-sm font-semibold ${msg.ok ? "text-emerald-600" : "text-rose-600"}`}>{msg.text}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={save}
          disabled={busy || !dirty}
          className="rounded-xl bg-violet-600 px-5 py-2.5 font-bold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {busy ? "Хадгалж байна…" : dirty ? "💾 Засварыг хадгалах" : "Өөрчлөлт алга"}
        </button>
        <button onClick={cancel} disabled={busy} className="rounded-xl bg-slate-100 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-200">
          Болих
        </button>
      </div>
    </div>
  );
}
