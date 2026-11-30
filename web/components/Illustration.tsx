import type { SceneKey } from "@/lib/situations";

// Simple flat scenes drawn from a few shapes and coloured by the theme tokens. Richer art can replace these later.
const P = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="-15" r="9" fill="var(--skin)" />
    <path d="M-17 16 C-17 -3 17 -3 17 16 Z" fill={`var(${c})`} />
  </g>
);
const Bubble = ({ x, y }: { x: number; y: number }) => (
  <g>
    <rect x={x} y={y} width="34" height="20" rx="9" fill="var(--card)" stroke="var(--line)" />
    <circle cx={x + 10} cy={y + 10} r="2" fill="var(--mute)" />
    <circle cx={x + 17} cy={y + 10} r="2" fill="var(--mute)" />
    <circle cx={x + 24} cy={y + 10} r="2" fill="var(--mute)" />
  </g>
);
const Cup = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="0" width="16" height="14" rx="3" fill="var(--card)" stroke="var(--furn)" strokeWidth="2" />
    <path d="M16 3 q7 0 7 6 q0 5 -7 5" fill="none" stroke="var(--furn)" strokeWidth="2" />
    <path d="M5 -3 q-3 -4 0 -8 M11 -3 q-3 -4 0 -8" fill="none" stroke="var(--mute)" strokeWidth="1.5" strokeLinecap="round" />
  </g>
);

function Scene({ k }: { k: SceneKey }) {
  switch (k) {
    case "meeting":
      return (
        <>
          <ellipse cx="120" cy="86" rx="76" ry="22" fill="var(--furn)" />
          <P x={70} y={62} c="--p1" /> <P x={120} y={52} c="--p2" /> <P x={170} y={62} c="--p3" /> <Bubble x={132} y={14} />
        </>
      );
    case "lecture":
      return (
        <>
          <rect x="60" y="14" width="120" height="28" rx="4" fill="var(--card)" stroke="var(--furn)" strokeWidth="2" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} cx={50 + c * 35 + r * 4} cy={78 + r * 18} r="7" fill={`var(${(r + c) % 2 ? "--p3" : "--p5"})`} />))}
        </>
      );
    case "cafe":
      return (
        <>
          <rect x="0" y="92" width="240" height="38" fill="var(--furn)" />
          <P x={70} y={74} c="--p2" /> <Cup x={120} y={72} /> <Cup x={160} y={72} />
        </>
      );
    case "standup":
      return (
        <>
          <rect x="40" y="14" width="160" height="38" rx="4" fill="var(--card)" stroke="var(--furn)" strokeWidth="2" />
          <rect x="52" y="22" width="22" height="22" fill="var(--p4)" /> <rect x="82" y="22" width="22" height="22" fill="var(--p2)" /> <rect x="112" y="22" width="22" height="22" fill="var(--p3)" />
          <P x={50} y={98} c="--p1" /> <P x={95} y={98} c="--p2" /> <P x={145} y={98} c="--p3" /> <P x={190} y={98} c="--p5" />
        </>
      );
    case "present":
      return (
        <>
          <rect x="104" y="14" width="116" height="74" rx="4" fill="var(--card)" stroke="var(--furn)" strokeWidth="2" />
          <rect x="118" y="58" width="14" height="22" fill="var(--p1)" /> <rect x="140" y="44" width="14" height="36" fill="var(--p2)" /> <rect x="162" y="32" width="14" height="48" fill="var(--p3)" /> <rect x="184" y="50" width="14" height="30" fill="var(--p4)" />
          <P x={60} y={90} c="--p5" s={1.2} />
        </>
      );
    case "group":
      return (
        <>
          <P x={120} y={40} c="--p1" /> <P x={70} y={96} c="--p2" /> <P x={170} y={96} c="--p3" />
          <path d="M96 66 L112 52 M144 66 L128 52" stroke="var(--furn)" strokeWidth="2" strokeDasharray="3 3" /> <Bubble x={136} y={10} />
        </>
      );
    case "intro":
      return (
        <>
          <P x={120} y={84} c="--p2" s={1.5} />
          <path d="M156 52 q16 -10 16 -26 M166 56 q22 -12 22 -36" fill="none" stroke="var(--p2)" strokeWidth="3" strokeLinecap="round" />
          <rect x="86" y="108" width="68" height="14" rx="3" fill="var(--card)" stroke="var(--furn)" />
        </>
      );
    case "client":
      return (
        <>
          <circle cx="62" cy="52" r="26" fill="var(--card)" stroke="var(--furn)" strokeWidth="3" />
          <path d="M62 52 V36 M62 52 L74 58" stroke="var(--acc)" strokeWidth="3" strokeLinecap="round" />
          <P x={150} y={88} c="--p1" s={1.3} /> <Bubble x={166} y={18} />
        </>
      );
    case "smalltalk":
      return (
        <>
          <P x={70} y={86} c="--p3" s={1.2} /> <P x={170} y={86} c="--p5" s={1.2} /> <Cup x={104} y={78} /> <Cup x={124} y={78} />
        </>
      );
    default:
      return (
        <>
          <path d="M30 104 C80 100 70 60 120 66 S190 40 210 26" fill="none" stroke="var(--furn)" strokeWidth="3" strokeDasharray="6 6" />
          <path d="M210 12 a9 9 0 0 1 9 9 c0 8 -9 17 -9 17 s-9 -9 -9 -17 a9 9 0 0 1 9 -9z" fill="var(--acc)" />
          <P x={40} y={94} c="--p1" />
        </>
      );
  }
}

export default function Illustration({ scene, bg }: { scene: SceneKey; bg: string }) {
  return (
    <svg className="art" viewBox="0 0 240 130" role="img" aria-label="Illustration of the situation">
      <rect width="240" height="130" fill={`var(${bg})`} />
      <Scene k={scene} />
    </svg>
  );
}
