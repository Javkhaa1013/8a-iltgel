import { qrPath } from "@/lib/qr";

// QR код (SVG). Серверт үүсэх тул гадны сервис, зураг татахгүй — офлайн, хэвлэхэд ч тод.
export default function QrCode({ text, className = "h-32 w-32", label }: { text: string; className?: string; label?: string }) {
  const { size, d } = qrPath(text);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label ?? "QR код"}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={d} fill="#17132b" />
    </svg>
  );
}
