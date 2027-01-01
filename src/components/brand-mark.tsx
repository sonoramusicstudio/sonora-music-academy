'use client';

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="SONORA logo" role="img">
      <rect x="1" y="1" width="46" height="46" rx="13" fill="#10131B" stroke="#E8B85C" strokeOpacity="0.45" />
      <circle cx="24" cy="24" r="15" stroke="#E8B85C" strokeOpacity="0.25" strokeWidth="1.2" />
      {[8, 13, 18, 23, 28, 33, 38].map((x, i) => {
        const heights = [7, 14, 21, 27, 19, 12, 7];
        const h = heights[i];
        return <rect key={x} x={x} y={24 - h / 2} width="2.6" height={h} rx="1.3" fill={i === 3 ? '#4FE0C0' : '#E8B85C'} />;
      })}
    </svg>
  );
}
