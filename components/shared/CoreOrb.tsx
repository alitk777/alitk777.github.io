import { profile } from "@/content/profile";

// The recurring hero element: a living core. It opens the story (parts of a system around it, light packets
// flowing on the buses) and returns at the finale with every capability on two counter-rotating orbits.
// Colours are flows: ui = interface (ember), svc = services (teal), data = data & AI (violet), core = architecture.

type Flow = "ui" | "svc" | "data" | "core";
const C = 300;

const PARTS: { t: string; c: Flow; a: number; g: string }[] = [
  { t: "Interface", c: "ui", a: -90, g: "M-6 -5h12v8h-12zM-3 6h6" },
  { t: "Architecture", c: "core", a: -30, g: "M0 -6l7 3.5-7 3.5-7-3.5zM-7 1.5l7 3.5 7-3.5" },
  { t: "Services", c: "svc", a: 30, g: "M-6 -6h5v5h-5zM1 1h5v5h-5zM-1 -3.5h4.5v4.5" },
  { t: "Data", c: "data", a: 90, g: "M-6 -4a6 2.4 0 1 0 12 0a6 2.4 0 1 0-12 0v8a6 2.4 0 0 0 12 0v-8" },
  { t: "AI", c: "data", a: 150, g: "M-5 -5h10v10h-10zM-2 -8v3M2 -8v3M-2 5v3M2 5v3M-8 -2h3M-8 2h3M5 -2h3M5 2h3" },
  { t: "Delivery", c: "svc", a: 210, g: "M-6 4l6-10 6 10M-3 -1h6M0 4v4" },
];

const R = 190;
const PW = 144;
const PH = 40;

const rad = (d: number) => (d * Math.PI) / 180;
const f = (v: number) => Math.round(v * 10) / 10;

function edge(a: number) {
  const cx = Math.cos(rad(a));
  const cy = Math.sin(rad(a));
  const d = Math.min(PW / 2 / Math.max(Math.abs(cx), 1e-6), PH / 2 / Math.max(Math.abs(cy), 1e-6));
  return { cx, cy, d };
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-core`} cx="42%" cy="38%" r="70%">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".22" stopColor="#d9d8ff" />
        <stop offset=".55" stopColor="#6e6bff" />
        <stop offset="1" stopColor="#2a27c9" />
      </radialGradient>
      <radialGradient id={`${id}-plasma-a`}>
        <stop offset="0" stopColor="#ff8a5c" stopOpacity=".95" />
        <stop offset="1" stopColor="#ff8a5c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-plasma-b`}>
        <stop offset="0" stopColor="#3fe0d0" stopOpacity=".85" />
        <stop offset="1" stopColor="#3fe0d0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-halo`}>
        <stop offset=".55" stopColor="#6e6bff" stopOpacity=".28" />
        <stop offset="1" stopColor="#6e6bff" stopOpacity="0" />
      </radialGradient>
      <clipPath id={`${id}-clip`}>
        <circle cx={C} cy={C} r="70" />
      </clipPath>
    </defs>
  );
}

function Core({ id }: { id: string }) {
  return (
    <g className="cv-orb-core">
      <circle className="cv-orb-halo" cx={C} cy={C} r="150" fill={`url(#${id}-halo)`} />
      <circle className="cv-orb-ping" cx={C} cy={C} r="78" />
      <circle className="cv-orb-ping p2" cx={C} cy={C} r="78" />
      <circle cx={C} cy={C} r="70" fill={`url(#${id}-core)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <g className="cv-orb-plasma">
          <circle cx={C - 26} cy={C + 18} r="46" fill={`url(#${id}-plasma-a)`} />
        </g>
        <g className="cv-orb-plasma p2">
          <circle cx={C + 28} cy={C - 10} r="40" fill={`url(#${id}-plasma-b)`} />
        </g>
      </g>
      <circle cx={C} cy={C} r="70" className="cv-orb-rim" />
      <ellipse cx={C - 20} cy={C - 30} rx="22" ry="12" className="cv-orb-spec" />
    </g>
  );
}

export function CoreOrb({ variant }: { variant: "prologue" | "finale" }) {
  const id = `orb-${variant}`;

  if (variant === "prologue") {
    return (
      <svg className="cv-orb" id="cvOrbPro" viewBox="0 0 600 600" role="img" aria-label="The parts of a software system around a living core">
        <Defs id={id} />
        <g className="cv-orb-ringA">
          <circle cx={C} cy={C} r="124" className="cv-orb-orbit" />
          <circle cx={C + 124} cy={C} r="3.2" className="cv-orb-sat svc" />
          <circle cx={C - 124} cy={C} r="2.4" className="cv-orb-sat ui" />
        </g>
        <g className="cv-orb-ringB">
          <circle cx={C} cy={C} r="282" className="cv-orb-orbit dotted" />
          <circle cx={C} cy={C - 282} r="3.6" className="cv-orb-sat data" />
          <circle cx={C} cy={C + 282} r="2.6" className="cv-orb-sat core" />
        </g>
        <g className="cv-orb-bus">
          {PARTS.map((p, i) => {
            const { cx, cy, d } = edge(p.a);
            const x1 = f(C + cx * 80);
            const y1 = f(C + cy * 80);
            const x2 = f(C + cx * (R - d - 6));
            const y2 = f(C + cy * (R - d - 6));
            const dpath = `M${x1} ${y1}L${x2} ${y2}`;
            return (
              <g key={p.t} className={`cv-orb-wire ${p.c}`}>
                <path d={dpath} className="cv-orb-trace" pathLength={100} />
                <path
                  d={dpath}
                  className="cv-run"
                  pathLength={100}
                  style={{ "--d": `${2.4 + (i % 3) * 0.5}s`, "--dl": `${-i * 0.7}s` } as React.CSSProperties}
                />
                <path
                  d={dpath}
                  className="cv-run back"
                  pathLength={100}
                  style={{ "--d": `${3.1 + (i % 2) * 0.6}s`, "--dl": `${-i * 1.1}s` } as React.CSSProperties}
                />
              </g>
            );
          })}
        </g>
        <Core id={id} />
        <g className="cv-orb-parts">
          {PARTS.map((p, i) => {
            const x = f(C + Math.cos(rad(p.a)) * R);
            const y = f(C + Math.sin(rad(p.a)) * R);
            return (
              <g key={p.t} className={`cv-orb-part ${p.c}`} transform={`translate(${x} ${y})`} data-i={i}>
                <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={PH / 2} />
                <g transform={`translate(${-PW / 2 + 22} 0)`} className="cv-orb-glyph">
                  <path d={p.g} />
                </g>
                <text x={-PW / 2 + 40} y="5">
                  {p.t}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

  // finale: roles on the inner orbit, interests on the outer one, labels counter-rotated to stay upright
  const inner = profile.roles;
  const outer = profile.interests;
  const pill = (t: string, fs: number) => Math.round(t.length * fs * 0.58 + 26);
  return (
    <svg className="cv-orb cv-orb-fin" id="cvOrbFin" viewBox="-80 -80 760 760" role="img" aria-label="Roles and interests orbiting the core">
      <Defs id={id} />
      <circle cx={C} cy={C} r="150" className="cv-orb-orbit" />
      <circle cx={C} cy={C} r="262" className="cv-orb-orbit dotted" />
      <circle cx={C} cy={C} r="150" className="cv-run ring svc" pathLength={100} style={{ "--d": "7s" } as React.CSSProperties} />
      <circle cx={C} cy={C} r="262" className="cv-run ring data back" pathLength={100} style={{ "--d": "11s" } as React.CSSProperties} />
      <Core id={id} />
      <g className="cv-orb-spin a">
        {inner.map((t, i) => {
          const a = rad(-90 + (360 / inner.length) * i);
          const w = pill(t, 13);
          return (
            <g key={t} className="cv-orb-node" transform={`translate(${f(C + Math.cos(a) * 150)} ${f(C + Math.sin(a) * 150)})`}>
              <g className="cv-orb-up a">
                <rect x={-w / 2} y={-16} width={w} height={32} rx={16} className="role" />
                <text y="4.5" textAnchor="middle" className="role">
                  {t}
                </text>
              </g>
            </g>
          );
        })}
      </g>
      <g className="cv-orb-spin b">
        {outer.map((t, i) => {
          const a = rad(-90 + 22.5 + (360 / outer.length) * i);
          const w = pill(t, 12);
          const c = (["ui", "svc", "data", "core"] as Flow[])[i % 4];
          return (
            <g key={t} className="cv-orb-node" transform={`translate(${f(C + Math.cos(a) * 262)} ${f(C + Math.sin(a) * 262)})`}>
              <g className="cv-orb-up b">
                <rect x={-w / 2} y={-14} width={w} height={28} rx={14} className={c} />
                <circle cx={-w / 2 + 13} cy="0" r="3" className={`dot ${c}`} />
                <text x={-w / 2 + 22} y="4" className="int">
                  {t}
                </text>
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
