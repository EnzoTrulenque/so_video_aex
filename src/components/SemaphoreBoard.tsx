import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';

export interface SemaphoreBoardProps {
  emptyCount: number; // 0..4 (Green)
  fullCount: number; // 0..4 (Amber)
  maxSlots?: number;
  emptyPulseAt?: number;
  fullPulseAt?: number;
  highlightBoard?: 'none' | 'empty' | 'full';
  style?: React.CSSProperties;
}

const TokenPanel: React.FC<{
  title: string;
  count: number;
  maxSlots: number;
  color: string;
  lightColor: string;
  glowColor: string;
  pulseAt?: number;
  highlighted: boolean;
  icon: 'slot' | 'gift';
}> = ({
  title,
  count,
  maxSlots,
  color,
  lightColor,
  glowColor,
  pulseAt = -100,
  highlighted,
  icon,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pulse =
    pulseAt >= 0 && frame >= pulseAt
      ? spring({
          frame: frame - pulseAt,
          fps,
          config: { damping: 10, stiffness: 240, mass: 0.7 },
        })
      : 1;

  const bumpScale =
    pulseAt >= 0 && frame >= pulseAt
      ? interpolate(pulse, [0, 0.5, 1], [1.12, 1.04, 1])
      : 1;

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 24,
        border: `3.5px solid ${highlighted ? color : COLORS.border}`,
        padding: '18px 22px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        boxShadow: highlighted
          ? `0 0 32px ${glowColor}, 0 12px 30px rgba(0,0,0,0.4)`
          : '0 10px 26px rgba(0,0,0,0.35)',
        transform: `scale(${bumpScale})`,
      }}
    >
      {/* Festive Top Ribbon Accent */}
      <div
        style={{
          width: 64,
          height: 6,
          borderRadius: 999,
          backgroundColor: color,
        }}
      />

      {/* Label */}
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: 22,
          fontWeight: 800,
          color: COLORS.textSoft,
          textAlign: 'center',
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>

      {/* Big Numeric Counter */}
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: 58,
          fontWeight: 900,
          color,
          lineHeight: 1,
          textShadow: `0 0 22px ${glowColor}`,
        }}
      >
        {count}
      </div>

      {/* Visual Token Chips (Fichas Natalinas) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginTop: 2,
        }}
      >
        {Array.from({ length: maxSlots }, (_, idx) => {
          const active = idx < count;
          return (
            <div
              key={idx}
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: active ? color : 'rgba(15, 23, 42, 0.72)',
                border: active
                  ? `3px solid ${lightColor}`
                  : '2.5px dashed rgba(148, 163, 184, 0.35)',
                boxShadow: active ? `0 0 14px ${glowColor}` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {active &&
                (icon === 'slot' ? (
                  <svg width="22" height="22" viewBox="0 0 24 24">
                    <path
                      d="M 5 12.5 L 10 17.5 L 19 7.5"
                      fill="none"
                      stroke="#052E16"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24">
                    <rect
                      x="4"
                      y="9"
                      width="16"
                      height="11"
                      rx="2.5"
                      fill="#451A03"
                    />
                    <rect x="3" y="6" width="18" height="4" rx="1.5" fill="#451A03" />
                    <rect x="10.5" y="6" width="3" height="14" fill={lightColor} />
                  </svg>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const SemaphoreBoard: React.FC<SemaphoreBoardProps> = ({
  emptyCount,
  fullCount,
  maxSlots = 4,
  emptyPulseAt,
  fullPulseAt,
  highlightBoard = 'none',
  style,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        gap: 20,
        width: 880,
        ...style,
      }}
    >
      <TokenPanel
        title="Vagas na Bancada"
        count={emptyCount}
        maxSlots={maxSlots}
        color={COLORS.empty}
        lightColor={COLORS.emptyLight}
        glowColor={COLORS.emptyGlow}
        pulseAt={emptyPulseAt}
        highlighted={highlightBoard === 'empty'}
        icon="slot"
      />
      <TokenPanel
        title="Presentes Prontos"
        count={fullCount}
        maxSlots={maxSlots}
        color={COLORS.full}
        lightColor={COLORS.fullLight}
        glowColor={COLORS.fullGlow}
        pulseAt={fullPulseAt}
        highlighted={highlightBoard === 'full'}
        icon="gift"
      />
    </div>
  );
};
