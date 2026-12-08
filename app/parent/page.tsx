import ParentLogin from "@/components/ParentLogin";
import Report from "@/components/Report";
import { currentParentChild } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Эцэг эхийн хэсэг · 8А", robots: { index: false, follow: false } };

// Эцэг эх багшаас авсан урилгын кодоор (эсвэл QR-аар) нэвтрэн ЗӨВХӨН өөрийн хүүхдийн тайланг үзнэ
export default async function ParentPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const child = await currentParentChild();
  if (!child) return <ParentLogin initialCode={(await searchParams).k ?? ""} />;
  return <Report id={child.id} forParent showLogout />;
}
