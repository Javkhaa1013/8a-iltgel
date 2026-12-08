// Сайтын хаягийг хүсэлтийн толгойноос тодорхойлно (QR, холбоос үүсгэхэд).
export async function siteOrigin(h: Headers | Promise<Headers>) {
  const headers = await h;
  const host = headers.get("host") ?? "iltgel-8a.vercel.app";
  const proto = headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
