import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { GiftBox } from './Props';

export interface BufferSlotItem {
  variant: number;
  addedAtFrame?: number;
}

export interface WorkbenchBufferProps {
  /** Array of 4 slots: null = empty dotted slot, object = occupied by gift */
  slots: (BufferSlotItem | null)[];
  /** Highlight a specific slot index (0..3) */
  highlightSlot?: number | null;
  highlightColor?: string;
  /** Red pulsing alert when full (e.g. 5th gift rejected) */
  fullAlert?: boolean;
  /** Show "X / 4" capacity counter badge on workbench front */
  showCapacity?: boolean;
  /** Label shown on the wooden apron */
  label?: string;
  /** Width of the workbench */
  width?: number;
  style?: React.CSSProperties;
}

export const WorkbenchBuffer: React.FC<WorkbenchBufferProps> = ({
  slots,
  highlightSlot = null,
  highlightColor = COLORS.danger,
  fullAlert = false,
  showCapacity = true,
  label = 'BANCADA',
  width = 580,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const normalizedSlots: (BufferSlotItem | null)[] = [
    slots[0] ?? null,
    slots[1] ?? null,
    slots[2] ?? null,
    slots[3] ?? null,
  ];
  const occupiedCount = normalizedSlots.filter(Boolean).length;
  const fullPulse = fullAlert ? 0.55 + 0.45 * Math.sin(frame * 0.35) : 0;

  return (
    <div
      style={{
        position: 'relative',
        width,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        ...style,
      }}
    >
      {/* 4 Dotted Buffer Slots sitting directly on top of the workbench */}
      <div
        style={{
          width: width - 48,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          padding: '12px 14px 10px',
          borderRadius: 20,
          backgroundColor: fullAlert
            ? `rgba(239, 68, 68, ${0.1 + fullPulse * 0.14})`
            : 'rgba(15, 23, 42, 0.42)',
          border: fullAlert
            ? `3px solid ${COLORS.danger}`
            : '2px solid rgba(148, 163, 184, 0.2)',
          marginBottom: -4,
          zIndex: 4,
          boxShadow: fullAlert
            ? `0 0 ${18 + fullPulse * 18}px ${COLORS.dangerGlow}`
            : undefined,
        }}
      >
        {normalizedSlots.map((slot, idx) => {
          const isHighlighted = highlightSlot === idx;
          const popScale = slot
            ? spring({
                frame: Math.max(0, frame - (slot.addedAtFrame ?? 0)),
                fps,
                config: { damping: 12, stiffness: 220, mass: 0.7 },
              })
            : 0;

          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                height: 108,
                borderRadius: 16,
                border: `3px dashed ${
                  isHighlighted
                    ? highlightColor
                    : slot
                      ? 'rgba(255, 255, 255, 0.24)'
                      : 'rgba(148, 163, 184, 0.45)'
                }`,
                backgroundColor: isHighlighted
                  ? `${highlightColor}24`
                  : slot
                    ? 'rgba(30, 41, 59, 0.55)'
                    : 'rgba(15, 23, 42, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isHighlighted
                  ? `0 0 22px ${highlightColor}55`
                  : undefined,
              }}
            >
              {/* Subtle slot number dot when empty */}
              {!slot && (
                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontSize: 22,
                    fontWeight: 800,
                    color: isHighlighted
                      ? highlightColor
                      : 'rgba(148, 163, 184, 0.42)',
                  }}
                >
                  {idx + 1}
                </div>
              )}

              {/* Gift occupying this buffer slot */}
              {slot && (
                <div
                  style={{
                    transform: `scale(${interpolate(popScale, [0, 1], [0.2, 1])}) translateY(${interpolate(popScale, [0, 1], [-18, 0])}px)`,
                  }}
                >
                  <GiftBox variant={slot.variant} size={82} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stylized Flat Wooden Workbench SVG */}
      <svg
        width={width}
        height={176}
        viewBox="0 0 580 176"
        style={{ overflow: 'visible', zIndex: 2 }}
      >
        {/* Floor shadow */}
        <ellipse cx="290" cy="168" rx="268" ry="12" fill="rgba(0,0,0,0.42)" />

        {/* Wooden Legs */}
        <rect x="44" y="64" width="32" height="102" rx="8" fill={COLORS.woodDark} />
        <rect x="504" y="64" width="32" height="102" rx="8" fill={COLORS.woodDark} />

        {/* Lower Crossbeam */}
        <rect x="64" y="124" width="452" height="18" rx="6" fill={COLORS.woodDark} />
        <rect
          x="64"
          y="124"
          width="452"
          height="5"
          rx="2.5"
          fill={COLORS.woodMid}
          opacity="0.6"
        />

        {/* Tabletop Front Apron */}
        <rect x="26" y="34" width="528" height="48" rx="10" fill={COLORS.woodMid} />
        {/* Wood Grain Accent Lines */}
        <line
          x1="46"
          y1="52"
          x2="132"
          y2="52"
          stroke={COLORS.woodDark}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.45"
        />
        <line
          x1="448"
          y1="64"
          x2="532"
          y2="64"
          stroke={COLORS.woodDark}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Tabletop Surface Slab */}
        <rect x="8" y="8" width="564" height="32" rx="12" fill={COLORS.woodTop} />
        {/* Top Highlight Bevel */}
        <rect
          x="18"
          y="12"
          width="544"
          height="7"
          rx="3.5"
          fill={COLORS.woodHighlight}
          opacity="0.7"
        />

        {/* Corner Metallic Bolts */}
        <circle cx="42" cy="58" r="4.5" fill="#451A03" />
        <circle cx="538" cy="58" r="4.5" fill="#451A03" />
      </svg>

      {/* Apron Label & Capacity Pill */}
      <div
        style={{
          position: 'absolute',
          top: 170,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          zIndex: 6,
        }}
      >
        <span
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: '0.08em',
            color: '#FEF3C7',
          }}
        >
          {label}
        </span>

        {showCapacity && (
          <span
            style={{
              padding: '3px 14px',
              borderRadius: 999,
              backgroundColor:
                occupiedCount === 4
                  ? COLORS.danger
                  : occupiedCount === 0
                    ? 'rgba(15, 23, 42, 0.7)'
                    : COLORS.full,
              color: occupiedCount === 0 ? COLORS.textSoft : COLORS.slateDark,
              fontFamily: FONT_FAMILY,
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            {occupiedCount} / 4
          </span>
        )}
      </div>
    </div>
  );
};
