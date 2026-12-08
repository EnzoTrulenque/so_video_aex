import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { GoldenKey } from '../components/Props';
import { COLORS, FONT_FAMILY, SAFE_AREA } from '../theme';

interface MiniClassicCardProps {
  number: string;
  title: string;
  subtitle: string;
  accent: string;
  icon: React.ReactNode;
  delay: number;
}

const MiniClassicCard: React.FC<MiniClassicCardProps> = ({
  number,
  title,
  subtitle,
  accent,
  icon,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 13, stiffness: 170, mass: 0.8 },
  });

  // Shrink from large vertical card scale into sleek side-by-side layout
  const scale = interpolate(enter, [0, 1], [1.28, 1]);
  const translateY = interpolate(enter, [0, 1], [-65, 0]);
  const opacity = interpolate(enter, [0, 0.55], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Subtle alternating floating highlight across the 3 options
  const bob = Math.sin(frame * 0.1 + delay * 0.4) * 7;

  return (
    <div
      style={{
        flex: 1,
        height: 410,
        borderRadius: 28,
        backgroundColor: COLORS.surface,
        border: `3.5px solid ${accent}`,
        boxShadow: `0 18px 36px rgba(0, 0, 0, 0.45), 0 0 26px ${accent}33`,
        padding: '22px 16px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        textAlign: 'center',
        transform: `translateY(${(translateY + bob).toFixed(1)}px) scale(${scale.toFixed(3)})`,
        opacity,
      }}
    >
      {/* Top Number Pill */}
      <div
        style={{
          padding: '6px 18px',
          borderRadius: 999,
          backgroundColor: accent,
          color: COLORS.slateDark,
          fontFamily: FONT_FAMILY,
          fontSize: 22,
          fontWeight: 900,
        }}
      >
        #{number}
      </div>

      {/* Crisp Flat Icon Illustration */}
      <div
        style={{
          width: 136,
          height: 136,
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          border: `2px solid ${COLORS.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </div>

      {/* Card Label */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 26,
            fontWeight: 900,
            color: COLORS.text,
            lineHeight: 1.12,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 18,
            fontWeight: 700,
            color: COLORS.textMuted,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Mini OS Seal */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 10px',
          borderRadius: 999,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: `1.5px solid ${COLORS.mutex}`,
        }}
      >
        <GoldenKey size={18} glow={false} />
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: COLORS.empty,
          }}
        />
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: COLORS.full,
          }}
        />
      </div>
    </div>
  );
};

export const Scene6CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const qPop = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 9, stiffness: 190, mass: 0.75 },
  });

  const textPop = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  // Pulsing golden "?" animation
  const qPulse = 1 + Math.sin(frame * 0.22) * 0.1;
  const qGlow = 24 + Math.sin(frame * 0.22) * 16;

  // Bouncing down arrow cue
  const arrowBounce = Math.sin(frame * 0.24) * 10;

  return (
    <AbsoluteFill>
      {/* Top Pulsing Golden "?" Hero Badge (inside safe zone >= 280px) */}
      <div
        style={{
          position: 'absolute',
          top: SAFE_AREA.top + 18,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 25,
        }}
      >
        <div
          style={{
            width: 176,
            height: 176,
            borderRadius: '50%',
            backgroundColor: 'rgba(234, 179, 8, 0.16)',
            border: `5px solid ${COLORS.mutex}`,
            boxShadow: `0 0 ${qGlow}px ${COLORS.mutexGlow}, inset 0 0 28px ${COLORS.mutexGlow}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${(interpolate(qPop, [0, 1], [0.2, 1]) * qPulse).toFixed(3)})`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 112,
              fontWeight: 900,
              color: COLORS.mutex,
              textShadow: `0 0 28px ${COLORS.mutexGlow}`,
              lineHeight: 1,
            }}
          >
            ?
          </span>
        </div>
      </div>

      {/* 3 Mini Cards Side-by-Side */}
      <div
        style={{
          position: 'absolute',
          top: 535,
          left: SAFE_AREA.horizontal - 10,
          right: SAFE_AREA.horizontal - 10,
          display: 'flex',
          flexDirection: 'row',
          gap: 18,
          zIndex: 15,
        }}
      >
        <MiniClassicCard
          number="1"
          title="Leitores e Escritores"
          subtitle="Lista do Noel"
          accent={COLORS.producer}
          delay={0}
          icon={
            <svg width="92" height="92" viewBox="0 0 92 92">
              <rect
                x="18"
                y="12"
                width="56"
                height="68"
                rx="10"
                fill="#FEF3C7"
                stroke="#D97706"
                strokeWidth="4"
              />
              <line x1="30" y1="30" x2="62" y2="30" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
              <line x1="30" y1="44" x2="58" y2="44" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
              <line x1="30" y1="58" x2="52" y2="58" stroke="#F97316" strokeWidth="5" strokeLinecap="round" />
              {/* Golden Quill */}
              <path d="M 56 64 Q 68 44 82 32 Q 74 52 60 68 Z" fill={COLORS.mutex} />
            </svg>
          }
        />

        <MiniClassicCard
          number="2"
          title="Jantar dos Filósofos"
          subtitle="5 Duendes • 5 Garfos"
          accent={COLORS.full}
          delay={8}
          icon={
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r="28"
                fill={COLORS.woodMid}
                stroke={COLORS.woodHighlight}
                strokeWidth="4"
              />
              <circle cx="48" cy="48" r="18" fill="#991B1B" />
              {Array.from({ length: 5 }, (_, k) => {
                const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
                const x = 48 + Math.cos(a) * 38;
                const y = 48 + Math.sin(a) * 38;
                return (
                  <circle
                    key={k}
                    cx={x}
                    cy={y}
                    r="7.5"
                    fill={k === 0 || k === 2 ? COLORS.empty : COLORS.producer}
                  />
                );
              })}
            </svg>
          }
        />

        <MiniClassicCard
          number="3"
          title="Barbeiro Sonolento"
          subtitle="Fila com Mutex"
          accent={COLORS.empty}
          delay={16}
          icon={
            <svg width="96" height="96" viewBox="0 0 96 96">
              {/* Mini Barber Pole + Waiting Chairs */}
              <rect x="16" y="18" width="18" height="60" rx="9" fill="#F8FAFC" />
              <rect x="16" y="28" width="18" height="10" fill="#EF4444" />
              <rect x="16" y="48" width="18" height="10" fill="#38BDF8" />
              <rect x="13" y="14" width="24" height="7" rx="3.5" fill={COLORS.mutex} />
              <rect x="13" y="75" width="24" height="7" rx="3.5" fill={COLORS.mutex} />
              {/* Protected Queue Box */}
              <rect
                x="44"
                y="24"
                width="38"
                height="48"
                rx="10"
                fill="rgba(234,179,8,0.18)"
                stroke={COLORS.mutex}
                strokeWidth="3.5"
              />
              <circle cx="55" cy="48" r="5" fill={COLORS.mutexLight} />
              <circle cx="71" cy="48" r="5" fill={COLORS.mutexLight} />
            </svg>
          }
        />
      </div>

      {/* Main CTA Headline (strictly inside safe zone <= 1600px) */}
      <div
        style={{
          position: 'absolute',
          top: 1030,
          left: SAFE_AREA.horizontal,
          right: SAFE_AREA.horizontal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 24,
          transform: `translateY(${interpolate(textPop, [0, 1], [35, 0])}px)`,
          opacity: interpolate(textPop, [0, 0.7], [0, 1], {
            extrapolateRight: 'clamp',
          }),
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 58,
            fontWeight: 900,
            lineHeight: 1.15,
            color: COLORS.text,
            letterSpacing: '-0.025em',
            textShadow: '0 8px 28px rgba(0, 0, 0, 0.65)',
            maxWidth: 880,
          }}
        >
          Qual você quer ver na{' '}
          <span style={{ color: COLORS.mutex, whiteSpace: 'nowrap' }}>
            Parte 2? 👇
          </span>
        </div>

        {/* Interactive Comment Callout Pill */}
        <div
          style={{
            padding: '16px 38px',
            borderRadius: 999,
            backgroundColor: COLORS.mutex,
            color: COLORS.slateDark,
            fontFamily: FONT_FAMILY,
            fontSize: 32,
            fontWeight: 900,
            boxShadow: `0 0 34px ${COLORS.mutexGlow}, 0 12px 28px rgba(0,0,0,0.45)`,
            transform: `translateY(${arrowBounce.toFixed(1)}px)`,
          }}
        >
          Comenta 1, 2 ou 3 aqui embaixo!
        </div>
      </div>
    </AbsoluteFill>
  );
};
