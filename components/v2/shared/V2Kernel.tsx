// The recurring hero element of v2: a living acid cell ("the kernel"). It opens the page as the O of
// TAVAKOLI, rides the lifecycle stairs as the token, and returns at the finale where ideas bud off it.
// Organic on purpose: a soft body that morphs (motion layer), a carbon nucleus, a slow dashed membrane.

export const V2_BLOBS = [
  "M100 20C130 14 166 30 176 62C188 98 178 138 150 162C122 186 78 188 50 166C22 144 12 104 24 70C36 38 70 26 100 20Z",
  "M106 18C140 22 170 44 178 80C186 118 168 156 136 174C104 190 62 180 38 154C14 128 14 88 30 58C48 28 76 14 106 18Z",
  "M94 22C128 16 164 36 174 70C184 104 176 144 148 166C120 186 80 184 54 168C26 150 14 112 22 80C30 46 62 28 94 22Z",
];

export function V2Kernel({ id, className = "", nucleus = true }: { id?: string; className?: string; nucleus?: boolean }) {
  return (
    <svg className={`v2-k ${className}`} id={id} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle className="v2-k-ping v2-a" cx="100" cy="100" r="92" />
      <path className="v2-k-body" d={V2_BLOBS[0]} />
      <path className="v2-k-sheen" d="M70 52C84 42 104 40 118 44" />
      {nucleus && (
        <g className="v2-k-nuc">
          <circle className="v2-k-mem v2-a" cx="100" cy="100" r="40" pathLength={100} />
          <circle className="v2-k-core" cx="100" cy="100" r="25" />
          <circle className="v2-k-dot v2-a" cx="100" cy="100" r="7" />
        </g>
      )}
    </svg>
  );
}
