import { cn } from "@/lib/utils";

/**
 * The brand motif: topographic contour lines.
 *
 * The design system calls `argusContours({ w, h, lines, seed })` but ships no
 * implementation, so this is that signature rendered. Contours are nested closed
 * rings around a high point, not horizontal waves — the rings share one set of
 * harmonics so they stay parallel and never cross, the way real terrain reads.
 *
 * Seeded on purpose: an unseeded random would draw one shape on the server and
 * another on the client.
 */
interface ContoursProps {
  width?: number;
  height?: number;
  lines?: number;
  seed?: number;
  /** Where the peak sits and where the mask keeps the lines, in percent. */
  focus?: { x: number; y: number };
  className?: string;
}

export function Contours({
  width = 1120,
  height = 540,
  lines = 13,
  seed = 11,
  focus = { x: 70, y: 20 },
  className,
}: ContoursProps) {
  const random = mulberry32(seed);

  const cx = (width * focus.x) / 100;
  const cy = (height * focus.y) / 100;
  const mask = `radial-gradient(120% 90% at ${focus.x}% ${focus.y}%, #000 30%, transparent 80%)`;

  // Shared across rings: same ridge, different elevation.
  const harmonics = [2, 3, 5, 7].map((frequency) => ({
    frequency,
    amplitude: 0.16 / frequency + random() * 0.05,
    phase: random() * Math.PI * 2,
  }));

  const step = Math.max(width, height) / (lines + 2);
  const rings = Array.from({ length: lines }, (_, index) => {
    const base = step * (index + 1.2);
    // Ridges soften as they spread out from the peak.
    const relief = 1 - index / (lines * 1.6);
    return ringPath(cx, cy, base, harmonics, relief);
  });

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        "text-grid-line pointer-events-none absolute inset-0 h-full w-full",
        className,
      )}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {rings.map((path, index) => (
        <path key={index} d={path} fill="none" stroke="currentColor" strokeWidth={1} />
      ))}
    </svg>
  );
}

interface Harmonic {
  frequency: number;
  amplitude: number;
  phase: number;
}

function ringPath(
  cx: number,
  cy: number,
  radius: number,
  harmonics: Harmonic[],
  relief: number,
): string {
  const samples = 72;
  const points: Array<[number, number]> = [];

  for (let i = 0; i < samples; i += 1) {
    const angle = (i / samples) * Math.PI * 2;
    const wobble = harmonics.reduce(
      (sum, h) => sum + h.amplitude * relief * Math.sin(h.frequency * angle + h.phase),
      0,
    );
    const r = radius * (1 + wobble);
    // Squashed vertically so the rings read as terrain seen at an angle.
    points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r * 0.62]);
  }

  return closedSpline(points);
}

/** Catmull-Rom through every sample, converted to cubic beziers and closed. */
function closedSpline(points: Array<[number, number]>): string {
  const at = (i: number) => points[(i + points.length) % points.length];
  let d = `M ${at(0)[0].toFixed(1)} ${at(0)[1].toFixed(1)}`;

  for (let i = 0; i < points.length; i += 1) {
    const [x0, y0] = at(i - 1);
    const [x1, y1] = at(i);
    const [x2, y2] = at(i + 1);
    const [x3, y3] = at(i + 2);

    const c1x = x1 + (x2 - x0) / 6;
    const c1y = y1 + (y2 - y0) / 6;
    const c2x = x2 - (x3 - x1) / 6;
    const c2y = y2 - (y3 - y1) / 6;

    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  return `${d} Z`;
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
