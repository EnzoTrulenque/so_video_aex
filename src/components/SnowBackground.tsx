import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS, VIDEO } from '../theme';

interface Flake {
  id: number;
  x: number;
  yOffset: number;
  size: number;
  speed: number; // cycles across height in 3000 frames (integer for seamless loop)
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  kind: 'star' | 'hex' | 'dot';
  rotSpeed: number;
}

// Deterministic pseudo-random generator for reproducible frames
const seeded = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const FLAKES: Flake[] = Array.from({ length: 34 }, (_, i) => {
  const r1 = seeded(i + 1);
  const r2 = seeded(i + 101);
  const r3 = seeded(i + 201);
  const r4 = seeded(i + 301);
  const r5 = seeded(i + 401);
  const kindIdx = i % 3;
  return {
    id: i,
    x: 40 + r1 * (VIDEO.width - 80),
    yOffset: r2 * VIDEO.height,
    size: 5 + r3 * 13,
    speed: 1 + Math.floor(r4 * 3), // 1, 2, or 3 full vertical loops per 3000 frames
    swayAmp: 12 + r5 * 26,
    swayFreq: 1 + Math.floor(r3 * 3),
    phase: r2 * Math.PI * 2,
    opacity: 0.12 + r4 * 0.24,
    kind: kindIdx === 0 ? 'star' : kindIdx === 1 ? 'hex' : 'dot',
    rotSpeed: (r1 > 0.5 ? 1 : -1) * (1 + Math.floor(r5 * 2)),
  };
});

export interface SnowBackgroundProps {
  /** Optional subtle accent radial glow color in the center */
  accentGlow?: string;
  /** Slows down snow speed visually (e.g. freeze frame in Scene 2) */
  timeScale?: number;
  /** Optional override frame for seamless time-slowing */
  effectiveFrame?: number;
}

export const SnowBackground: React.FC<SnowBackgroundProps> = ({
  accentGlow = 'rgba(56, 189, 248, 0.08)',
  effectiveFrame,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = effectiveFrame ?? rawFrame;
  const t = (frame % VIDEO.durationInFrames) / VIDEO.durationInFrames; // 0..1 seamless

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: 'hidden',
      }}
    >
      {/* Subtle atmospheric radial gradient */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, ${accentGlow} 0%, rgba(15, 23, 42, 0) 62%), radial-gradient(circle at 50% 100%, rgba(30, 41, 59, 0.55) 0%, rgba(15, 23, 42, 0) 55%)`,
        }}
      />

      {/* Discreet geometric grid (#1E293B) */}
      <svg
        width={VIDEO.width}
        height={VIDEO.height}
        viewBox={`0 0 ${VIDEO.width} ${VIDEO.height}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <pattern
            id="workshop-grid"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke={COLORS.grid}
              strokeWidth="1.5"
              opacity="0.72"
            />
          </pattern>
          <pattern
            id="workshop-grid-dots"
            width="180"
            height="180"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="0" cy="0" r="2.5" fill="#334155" opacity="0.65" />
            <circle cx="180" cy="0" r="2.5" fill="#334155" opacity="0.65" />
            <circle cx="0" cy="180" r="2.5" fill="#334155" opacity="0.65" />
          </pattern>
        </defs>

        <rect width={VIDEO.width} height={VIDEO.height} fill="url(#workshop-grid)" />
        <rect
          width={VIDEO.width}
          height={VIDEO.height}
          fill="url(#workshop-grid-dots)"
        />

        {/* Subtle geometric snowflakes falling in seamless loop */}
        {FLAKES.map((flake) => {
          const rawY = (flake.yOffset + t * flake.speed * VIDEO.height) % VIDEO.height;
          const x =
            flake.x +
            Math.sin(t * Math.PI * 2 * flake.swayFreq + flake.phase) * flake.swayAmp;
          const rotation = t * 360 * flake.rotSpeed;

          return (
            <g
              key={flake.id}
              transform={`translate(${x.toFixed(1)}, ${rawY.toFixed(1)}) rotate(${rotation.toFixed(1)})`}
              opacity={flake.opacity}
            >
              {flake.kind === 'dot' && (
                <circle r={flake.size * 0.42} fill="#E2E8F0" />
              )}
              {flake.kind === 'hex' && (
                <polygon
                  points={Array.from({ length: 6 }, (_, k) => {
                    const a = (Math.PI / 3) * k;
                    return `${(Math.cos(a) * flake.size * 0.65).toFixed(1)},${(Math.sin(a) * flake.size * 0.65).toFixed(1)}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1.8"
                />
              )}
              {flake.kind === 'star' && (
                <g stroke="#E2E8F0" strokeWidth="1.8" strokeLinecap="round">
                  <line x1={-flake.size} y1="0" x2={flake.size} y2="0" />
                  <line
                    x1={-flake.size * 0.5}
                    y1={-flake.size * 0.866}
                    x2={flake.size * 0.5}
                    y2={flake.size * 0.866}
                  />
                  <line
                    x1={-flake.size * 0.5}
                    y1={flake.size * 0.866}
                    x2={flake.size * 0.5}
                    y2={-flake.size * 0.866}
                  />
                  <circle r={flake.size * 0.2} fill="#E2E8F0" stroke="none" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
