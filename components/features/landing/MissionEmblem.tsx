import { FC } from "react";

/** An Apollo-style mission patch built entirely in SVG: an aperture-shutter core
 *  inside an orbit ring, ticked bezel, and a few stars. Accent uses theme tokens. */
export const MissionEmblem: FC<{ size?: number; className?: string }> = ({
  size = 220,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 200 200"
    className={className}
    aria-label="Aperture mission emblem"
    role="img"
  >
    <defs>
      <radialGradient id="emblem-sky" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stopColor="#2a1d5e" />
        <stop offset="60%" stopColor="#140e33" />
        <stop offset="100%" stopColor="#0a0720" />
      </radialGradient>
      <linearGradient id="emblem-blade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="rgb(var(--accent-ink))" />
        <stop offset="100%" stopColor="rgb(var(--accent))" />
      </linearGradient>
    </defs>

    {/* bezel */}
    <circle cx="100" cy="100" r="96" fill="url(#emblem-sky)" stroke="rgb(var(--accent))" strokeWidth="3" />
    <circle cx="100" cy="100" r="86" fill="none" stroke="rgb(var(--accent) / 0.35)" strokeWidth="1" />

    {/* bezel ticks */}
    <g stroke="rgb(var(--accent) / 0.55)" strokeWidth="1.4">
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        const r1 = 86;
        const r2 = i % 4 === 0 ? 78 : 82;
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * r1}
            y1={100 + Math.sin(a) * r1}
            x2={100 + Math.cos(a) * r2}
            y2={100 + Math.sin(a) * r2}
          />
        );
      })}
    </g>

    {/* orbit */}
    <ellipse
      cx="100"
      cy="100"
      rx="70"
      ry="28"
      fill="none"
      stroke="rgb(var(--accent) / 0.7)"
      strokeWidth="1.6"
      transform="rotate(-24 100 100)"
    />
    <circle cx="158" cy="78" r="4.5" fill="rgb(var(--accent-ink))" transform="rotate(-24 100 100)" />

    {/* aperture shutter core */}
    <g>
      {[0, 60, 120, 180, 240, 300].map((d) => (
        <path
          key={d}
          d="M100 100 L100 64 A36 36 0 0 1 131 82 Z"
          transform={`rotate(${d} 100 100)`}
          fill="url(#emblem-blade)"
          opacity={0.55 + (d / 360) * 0.45}
        />
      ))}
      <circle cx="100" cy="100" r="11" fill="#0a0720" stroke="rgb(var(--accent))" strokeWidth="2" />
    </g>

    {/* scattered stars */}
    <g fill="#ffffff">
      <circle cx="44" cy="58" r="1.6" opacity="0.9" />
      <circle cx="150" cy="132" r="1.3" opacity="0.8" />
      <circle cx="62" cy="140" r="1" opacity="0.7" />
      <circle cx="138" cy="52" r="1.1" opacity="0.75" />
    </g>
  </svg>
);
