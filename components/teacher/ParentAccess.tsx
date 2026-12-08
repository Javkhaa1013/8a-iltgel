"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  studentId: string;
  name: string;
  /** Эцэг эхийн 8 тэмдэгт урилгын код */
  code: string;
  /** QR карт хэвлэх хуудасны хаяг */
  invitePath: string;
  /** Нэвтрэхгүйгээр шууд нээгдэх нууц тайлангийн хаяг */
  reportPath: string;
  /** Серверт үүссэн QR (SVG) */
  qr: React.ReactNode;
};

// Багш эцэг эхэд өгөх хэсэг: QR, урилгын код, холбоос. Код зөвхөн энэ нэг хүүхдийн тайланг нээнэ.
export default function ParentAccess({ studentId, name, code, invitePath, reportPath, qr }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  async function copy(what: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 2500);
    } catch {
      prompt("Хуулж авна уу:", text);
    }
  }

  async function reset() {
    if (!confirm(`${name}-ийн эцэг эхэд шинэ урилгын код үүсгэх үү?\n\nХуучин код, хэвлэсэн QR ажиллахаа болино.`)) return;
    setBusy(true);
    await fetch(`/api/students/${studentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reset_parent_code: true }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 text-left font-display font-bold">
        👨‍👩‍👧 Эцэг эхэд өгөх QR ба урилгын код
        <span className="ml-auto text-sm font-normal text-slate-500">{open ? "▲ хаах" : "▼ харах"}</span>
      </button>

      {open && (
        <div className="mt-3 flex flex-wrap items-start gap-5">
          <div className="text-center">
            <div className="w-36 rounded-xl bg-white p-1 ring-1 ring-slate-200">{qr}</div>
            <div className="mt-1 text-xs text-slate-500">Утсаараа уншуулна</div>
          </div>
          <div className="min-w-56 flex-1">
            <div className="text-sm text-slate-500">Урилгын код</div>
            <div className="font-mono text-3xl font-bold tracking-[0.2em]">{code}</div>
            <div className="mt-1 text-sm text-slate-500">
              Эцэг эх <b className="text-slate-700">{origin}/parent</b> хаягт энэ кодоо оруулбал зөвхөн {name}-ийн явцыг харж, зөвлөгөө бичнэ.
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <button
                onClick={() => copy("invite", `${origin}${invitePath}`)}
                className="rounded-xl bg-violet-600 px-3 py-2 font-bold text-white hover:bg-violet-700"
              >
                {copied === "invite" ? "✅ Хуулсан" : "🔗 Урилгын холбоос хуулах"}
              </button>
              <button
                onClick={() => copy("code", code)}
                className="rounded-xl bg-white px-3 py-2 font-bold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50"
              >
                {copied === "code" ? "✅ Хуулсан" : "📋 Код хуулах"}
              </button>
              <a
                href={reportPath}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-white px-3 py-2 font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              >
                👁 Тайланг нь үзэх
              </a>
              <button
                disabled={busy}
                onClick={reset}
                className="rounded-xl px-3 py-2 font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
              >
                🔄 Шинэ код
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Код алдагдвал &quot;Шинэ код&quot; дарна — хуучин нь тэр дор хүчингүй болно. Бүх ангийн QR картыг нэг дор хэвлэхийг
              &quot;Сурагчид ба код&quot; хэсгээс хийнэ.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
