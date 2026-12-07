import { useEffect, useState } from 'react';
import { useReduceMotion } from '../hooks/useReduceMotion';

interface ShapeDef {
  points: number;
  innerFactor: number;
}

const SHAPES: ShapeDef[] = [
  { points: 10, innerFactor: 0.72 },
  { points: 6, innerFactor: 0.64 },
  { points: 4, innerFactor: 0.56 },
  { points: 8, innerFactor: 0.80 },
  { points: 5, innerFactor: 0.62 },
  { points: 7, innerFactor: 0.74 },
];

function buildPolygonPath(cx: number, cy: number, radius: number, points: number, innerFactor: number): string {
  const step = Math.PI / points;
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * innerFactor;
    const angle = i * step - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    coords.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M${coords.join(' L')} Z`;
}

function interpolatePaths(
  cx: number,
  cy: number,
  radius: number,
  a: ShapeDef,
  b: ShapeDef,
  t: number
): string {
  const samples = 48;
  const coords: string[] = [];
  for (let i = 0; i < samples; i++) {
    const theta = (i / samples) * Math.PI * 2 - Math.PI / 2;
    const ra =
      radius *
      ((a.innerFactor + 1) / 2 + ((1 - a.innerFactor) / 2) * Math.cos(a.points * theta));
    const rb =
      radius *
      ((b.innerFactor + 1) / 2 + ((1 - b.innerFactor) / 2) * Math.cos(b.points * theta));
    const r = ra + (rb - ra) * t;
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    coords.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M${coords.join(' L')} Z`;
}

export function M3LoadingIndicator({ size = 64 }: { size?: number }) {
  const reduceMotion = useReduceMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      setPhase((elapsed / 680) % SHAPES.length);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduceMotion]);

  const safePhase = Number.isFinite(phase) && phase >= 0 ? phase : 0;
  const len = SHAPES.length;
  const idxA = ((Math.floor(safePhase) % len) + len) % len;
  const idxB = (idxA + 1) % len;
  const shapeA = SHAPES[idxA] ?? SHAPES[0];
  const shapeB = SHAPES[idxB] ?? SHAPES[0];
  const frac = safePhase - Math.floor(safePhase);
  const eased = 0.5 - 0.5 * Math.cos(frac * Math.PI);
  const rotation = reduceMotion ? 0 : (safePhase * 60) % 360;

  const pathD = reduceMotion
    ? buildPolygonPath(24, 24, 17, SHAPES[0].points, SHAPES[0].innerFactor)
    : interpolatePaths(24, 24, 17, shapeA, shapeB, eased);

  return (
    <div
      className="inline-flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: 'var(--ff-primary-container)',
        color: 'var(--ff-on-primary-container)',
      }}
      role="progressbar"
      aria-label="Loading"
    >
      <svg
        width={Math.round(size * 0.74)}
        height={Math.round(size * 0.74)}
        viewBox="0 0 48 48"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <path d={pathD} fill="currentColor" />
      </svg>
    </div>
  );
}
