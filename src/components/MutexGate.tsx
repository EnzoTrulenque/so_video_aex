import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { GoldenKey } from './Props';

export type MutexGateState = 'idle' | 'producer' | 'consumer';

export interface MutexGateProps {
  /** Who currently holds the Mutex key and opened the safety gate */
  state: MutexGateState;
  /** Frame when the current state began, for smooth spring door open/close */
  stateChangedAt?: number;
  /** Width matching the workbench slots region */
  width?: number;
  /** Hide the key on hook (e.g. while key is flying to/from an elf) */
  hideHookKey?: boolean;
  style?: React.CSSProperties;
}

export const MutexGate: React.FC<MutexGateProps> = ({
  state,
  stateChangedAt = 0,
  width = 556,
  hideHookKey = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isOpen = state !== 'idle';
  const progress = spring({
    frame: Math.max(0, frame - stateChangedAt),
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.9 },
  });

  const openAmount = isOpen ? progress : 1 - progress;

  const accentColor =
    state === 'producer'
      ? COLORS.producer
      : state === 'consumer'
        ? COLORS.consumer
        : COLORS.mutex;

  const glowColor =
    state === 'producer'
      ? COLORS.producerGlow
      : state === 'consumer'
        ? COLORS.consumerGlow
        : COLORS.mutexGlow;

  // Two split safety hatch doors that slide outward when open
  const slideOffset = interpolate(openAmount, [0, 1], [0, width * 0.44]);
  const barOpacity = interpolate(openAmount, [0, 0.85, 1], [0.95, 0.25, 0.08]);

  // Subtle idle key swing on the hook
  const hookSwing = Math.sin(frame * 0.08) * 6;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height: 150,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {/* Top Security Arch Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 24,
          border: `4px solid ${accentColor}`,
          boxShadow: isOpen
            ? `0 0 34px ${glowColor}, inset 0 0 24px ${glowColor}`
            : `0 0 18px rgba(234, 179, 8, 0.25)`,
          overflow: 'hidden',
        }}
      >
        {/* Left sliding safety hatch door */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: '50%',
            transform: `translateX(${-slideOffset}px)`,
            background:
              'repeating-linear-gradient(90deg, rgba(15,23,42,0.58) 0px, rgba(15,23,42,0.58) 18px, rgba(51,65,85,0.45) 18px, rgba(51,65,85,0.45) 26px)',
            borderRight: `3px solid ${accentColor}`,
            opacity: barOpacity,
          }}
        />

        {/* Right sliding safety hatch door */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            width: '50%',
            transform: `translateX(${slideOffset}px)`,
            background:
              'repeating-linear-gradient(90deg, rgba(15,23,42,0.58) 0px, rgba(15,23,42,0.58) 18px, rgba(51,65,85,0.45) 18px, rgba(51,65,85,0.45) 26px)',
            borderLeft: `3px solid ${accentColor}`,
            opacity: barOpacity,
          }}
        />

        {/* Active Access Corner Glow */}
        {isOpen && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(180deg, ${accentColor}26 0%, transparent 45%)`,
            }}
          />
        )}
      </div>

      {/* Top Hook & Hanging Golden Key Badge */}
      <div
        style={{
          position: 'absolute',
          top: -54,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 20px',
          borderRadius: 999,
          backgroundColor: COLORS.surface,
          border: `3px solid ${accentColor}`,
          boxShadow: `0 8px 24px rgba(0,0,0,0.45), 0 0 18px ${glowColor}`,
          whiteSpace: 'nowrap',
        }}
      >
        {/* Keyhook circle or active lock icon */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: `2px dashed ${accentColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {state === 'idle' && !hideHookKey ? (
            <div
              style={{
                transform: `rotate(${hookSwing}deg)`,
                transformOrigin: 'top center',
              }}
            >
              <GoldenKey size={36} glow />
            </div>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24">
              <rect
                x="5"
                y="11"
                width="14"
                height="10"
                rx="3"
                fill={accentColor}
              />
              <path
                d={
                  isOpen
                    ? 'M 8 11 V 7 C 8 4.2 16 4.2 16 7'
                    : 'M 8 11 V 7 C 8 4.2 16 4.2 16 7 V 11'
                }
                fill="none"
                stroke={accentColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>

        <span
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 21,
            fontWeight: 900,
            color: accentColor,
            letterSpacing: '0.02em',
          }}
        >
          {state === 'idle'
            ? 'CHAVE MUTEX LIVRE'
            : state === 'producer'
              ? 'EM USO: FABRICANTE'
              : 'EM USO: EMBRULHADOR'}
        </span>
      </div>
    </div>
  );
};
