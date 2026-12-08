"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Эцэг эх багшаас авсан урилгын кодоо (эсвэл QR уншуулсан холбоосоо) оруулж хүүхдийнхээ тайланг нээнэ
export default function ParentLogin({ initialCode = "" }: { initialCode?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const tried = useRef(false);

  async function send(value: string) {
    setLoading(true);
    setError("");
    const res = await fetch("/api/parent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: value }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error || "Алдаа гарлаа");
    router.replace("/parent");
    router.refresh();
  }

  // QR уншуулж орсон бол (/parent?k=КОД) өөрөө шалгаад нээнэ
  useEffect(() => {
    if (tried.current || code.length !== 8) return;
    tried.current = true;
    send(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid min-h-screen place-items-center bg-[#0f0a1f] p-4">
      <form
        onSubmit={(e) => (e.preventDefault(), send(code))}
        className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl"
      >
        <div className="text-5xl">👨‍👩‍👧</div>
        <h1 className="mt-3 font-display text-xl font-bold">Эцэг эхийн хэсэг</h1>
        <p className="mt-1 text-sm text-slate-500">
          Багшаас авсан <b>8 тэмдэгт урилгын кодоо</b> оруулна уу. Та зөвхөн өөрийн хүүхдийн явцыг харна.
        </p>
        <input
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
          className="mt-5 w-full rounded-xl border-2 border-slate-200 px-3 py-3 text-center font-mono text-2xl font-bold tracking-[0.2em] outline-none focus:border-violet-500"
          placeholder="ABCD2345"
          autoComplete="off"
          autoCapitalize="characters"
          inputMode="text"
        />
        {error && <p className="mt-2 text-sm font-semibold text-rose-600">{error}</p>}
        <button
          disabled={loading || code.length !== 8}
          className="mt-4 w-full rounded-xl bg-violet-600 py-3 font-bold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {loading ? "Шалгаж байна…" : "Хүүхдийнхээ явцыг харах"}
        </button>
        <p className="mt-4 text-xs text-slate-400">
          Код байхгүй бол ангийн багшаас QR карт эсвэл код авна уу. Кодоо бусдад бүү дамжуул — энэ код таны хүүхдийн тайланг нээдэг.
        </p>
        <Link href="/" className="mt-3 inline-block text-sm text-slate-500 hover:underline">
          ← Нүүр хуудас
        </Link>
      </form>
    </div>
  );
}
