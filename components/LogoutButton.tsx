"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton({ who }: { who: "teacher" | "student" | "parent" }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch(`/api/${who === "teacher" ? "teacher" : who === "parent" ? "parent" : "student"}`, { method: "DELETE" });
        router.push("/");
        router.refresh();
      }}
      className="rounded-xl px-3 py-2 text-slate-500 hover:bg-white"
    >
      Гарах
    </button>
  );
}
