import { FC } from "react";

/** Procedural low-poly, black & white aperture mark: a faceted hexagonal lens
 *  built from flat-shaded triangles in a grayscale ramp (no raster assets). */
const R = 46;
const r = 19;
const C = 50;
const verts = (radius: number, offset: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90 + offset);
    return [C + radius * Math.cos(a), C + radius * Math.sin(a)] as const;
  });

const OUTER = verts(R, 0);
const INNER = verts(r, 30);
// grayscale ramp arranged to read as a faceted, side-lit solid
const FACETS = ["#111111", "#3a3a3a", "#5c5c5c", "#1f1f1f", "#4a4a4a", "#2b2b2b"];
const BLADES = ["#d6d6d6", "#9a9a9a", "#bfbfbf", "#828282", "#cfcfcf", "#8e8e8e"];

export const LowPolyLogo: FC<{ size?: number; className?: string }> = ({ size = 64, className }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} role="img" aria-label="Aperture logo">
    {/* outer faceted ring */}
    {OUTER.map((o, i) => {
      const o2 = OUTER[(i + 1) % 6];
      const inn = INNER[(i + 1) % 6];
      return (
        <g key={i}>
          <polygon points={`${o[0]},${o[1]} ${o2[0]},${o2[1]} ${inn[0]},${inn[1]}`} fill={FACETS[i]} />
          <polygon points={`${o[0]},${o[1]} ${inn[0]},${inn[1]} ${INNER[i][0]},${INNER[i][1]}`} fill={BLADES[i]} />
        </g>
      );
    })}
    {/* inner aperture opening */}
    <polygon points={INNER.map((p) => `${p[0]},${p[1]}`).join(" ")} fill="#0a0a0a" />
    <polygon points={verts(r * 0.55, 30).map((p) => `${p[0]},${p[1]}`).join(" ")} fill="#f4f4f4" />
  </svg>
);
