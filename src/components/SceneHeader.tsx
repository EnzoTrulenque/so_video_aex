import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY, SAFE_AREA } from '../theme';

export interface SceneHeaderProps {
  title: string;
  kicker?: string;
  accentColor?: string;
  delay?: number;
  fontSize?: number;
}

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  title,
  kicker,
  accentColor = COLORS.producer,
  delay = 0,
  fontSize = 54,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.9 },
  });

  const translateY = interpolate(enter, [0, 1], [-28, 0]);
  const opacity = interpolate(enter, [0, 0.7], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE_AREA.top + 10,
        left: SAFE_AREA.horizontal,
        right: SAFE_AREA.horizontal,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 14,
        transform: `translateY(${translateY}px)`,
        opacity,
        zIndex: 40,
      }}
    >
      {kicker && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(30, 41, 59, 0.88)',
            border: `2px solid ${accentColor}`,
            color: accentColor,
            fontFamily: FONT_FAMILY,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: accentColor,
              display: 'inline-block',
            }}
          />
          {kicker}
        </div>
      )}

      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.12,
          color: COLORS.text,
          letterSpacing: '-0.025em',
          textShadow: '0 6px 24px rgba(15, 23, 42, 0.85)',
          maxWidth: 920,
        }}
      >
        {title}
      </div>
    </div>
  );
};
