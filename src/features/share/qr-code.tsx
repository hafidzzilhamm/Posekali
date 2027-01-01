import { encode } from "uqr";

/** Black on white with a quiet border, whatever the theme: phone cameras need the contrast. */
export function QrCode({ value, label }: { value: string; label: string }) {
  const { data, size } = encode(value, { border: 3 });
  const path = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : []))).join("");
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className="w-full max-w-80 rounded-xl bg-white">
      <path d={path} fill="#000" />
    </svg>
  );
}
