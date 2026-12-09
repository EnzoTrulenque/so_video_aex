import React from 'react';
import { COLORS, FONT_FAMILY } from '../theme';

const GIFT_PALETTES = [
  { box: '#EF4444', lid: '#DC2626', ribbon: '#FDE047' }, // Classic Christmas Red + Gold
  { box: '#22C55E', lid: '#16A34A', ribbon: '#FEF08A' }, // Christmas Green + Gold
  { box: '#38BDF8', lid: '#0284C7', ribbon: '#F8FAFC' }, // Ice Blue + White
  { box: '#A855F7', lid: '#7E22CE', ribbon: '#FDE047' }, // Festive Purple + Gold
  { box: '#F59E0B', lid: '#D97706', ribbon: '#FEF2F2' }, // Amber + Cream
];

export interface GiftBoxProps {
  variant?: number;
  size?: number;
  style?: React.CSSProperties;
}

export const GiftBox: React.FC<GiftBoxProps> = ({
  variant = 0,
  size = 76,
  style,
}) => {
  const palette = GIFT_PALETTES[Math.abs(variant) % GIFT_PALETTES.length];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      style={{ overflow: 'visible', ...style }}
    >
      {/* Bow loops */}
      <path
        d="M 40 20 C 28 4, 16 14, 24 22 C 28 26, 36 23, 40 20 Z"
        fill={palette.ribbon}
      />
      <path
        d="M 40 20 C 52 4, 64 14, 56 22 C 52 26, 44 23, 40 20 Z"
        fill={palette.ribbon}
      />
      <circle cx="40" cy="20" r="4.5" fill={palette.ribbon} />

      {/* Box Body */}
      <rect x="14" y="30" width="52" height="42" rx="7" fill={palette.box} />
      {/* Subtle shading on right half */}
      <path
        d="M 44 30 H 59 A 7 7 0 0 1 66 37 V 65 A 7 7 0 0 1 59 72 H 44 Z"
        fill="rgba(0,0,0,0.12)"
      />
      {/* Box Lid */}
      <rect x="10" y="20" width="60" height="14" rx="5" fill={palette.lid} />
      {/* Vertical Ribbon */}
      <rect x="35" y="20" width="10" height="52" fill={palette.ribbon} />
      {/* Horizontal Ribbon */}
      <rect x="14" y="46" width="52" height="8" fill={palette.ribbon} />
      {/* Top highlight */}
      <rect
        x="16"
        y="23"
        width="16"
        height="3.5"
        rx="1.75"
        fill="rgba(255,255,255,0.28)"
      />
    </svg>
  );
};

export interface GiftSackProps {
  size?: number;
  style?: React.CSSProperties;
}

export const GiftSack: React.FC<GiftSackProps> = ({ size = 148, style }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      style={{ overflow: 'visible', ...style }}
    >
      {/* Floor shadow */}
      <ellipse cx="70" cy="128" rx="50" ry="9" fill="rgba(0,0,0,0.34)" />
      {/* Ruffled top */}
      <path
        d="M 48 34 L 40 16 Q 55 20 62 12 Q 70 22 78 12 Q 86 20 100 16 L 92 34 Z"
        fill="#DC2626"
      />
      {/* Sack body */}
      <path
        d="M 48 34 C 24 52, 16 88, 24 114 C 30 126, 48 128, 70 128 C 92 128, 110 126, 116 114 C 124 88, 116 52, 92 34 Z"
        fill="#B91C1C"
      />
      {/* Light highlight on left bulge */}
      <path
        d="M 46 46 C 32 62, 29 88, 35 106"
        fill="none"
        stroke="#EF4444"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Patch stitch detail */}
      <rect
        x="76"
        y="74"
        width="22"
        height="20"
        rx="4"
        fill="#991B1B"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeDasharray="4 3"
        transform="rotate(8 87 84)"
      />
      {/* Golden rope tie */}
      <rect x="44" y="31" width="52" height="9" rx="4.5" fill={COLORS.mutex} />
      <path
        d="M 70 38 Q 60 52 54 58 M 70 38 Q 80 52 86 58"
        fill="none"
        stroke={COLORS.mutex}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="54" cy="58" r="4" fill={COLORS.mutexLight} />
      <circle cx="86" cy="58" r="4" fill={COLORS.mutexLight} />
    </svg>
  );
};

export interface GoldenKeyProps {
  size?: number;
  glow?: boolean;
  style?: React.CSSProperties;
}

export const GoldenKey: React.FC<GoldenKeyProps> = ({
  size = 72,
  glow = true,
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      style={{
        overflow: 'visible',
        filter: glow ? `drop-shadow(0 0 12px ${COLORS.mutexGlow})` : undefined,
        ...style,
      }}
    >
      {/* Key Bow (ring) */}
      <circle
        cx="26"
        cy="40"
        r="16"
        fill="none"
        stroke={COLORS.mutex}
        strokeWidth="8"
      />
      <circle
        cx="26"
        cy="40"
        r="16"
        fill="none"
        stroke={COLORS.mutexLight}
        strokeWidth="2.5"
        strokeDasharray="18 82"
      />
      {/* Key Shaft */}
      <rect x="40" y="35.5" width="32" height="9" rx="4.5" fill={COLORS.mutex} />
      {/* Key Teeth */}
      <rect x="52" y="42" width="6.5" height="11" rx="2.5" fill={COLORS.mutex} />
      <rect x="63" y="42" width="6.5" height="14" rx="2.5" fill={COLORS.mutex} />
      {/* Shine */}
      <rect
        x="44"
        y="37.5"
        width="20"
        height="2.5"
        rx="1.25"
        fill={COLORS.mutexLight}
      />
    </svg>
  );
};

export interface ChristmasBellProps {
  size?: number;
  ringAngle?: number;
  style?: React.CSSProperties;
}

export const ChristmasBell: React.FC<ChristmasBellProps> = ({
  size = 68,
  ringAngle = 0,
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      style={{ overflow: 'visible', ...style }}
    >
      <g transform={`rotate(${ringAngle} 40 16)`}>
        {/* Handle */}
        <rect x="36" y="4" width="8" height="16" rx="4" fill="#9A4E1B" />
        {/* Clapper */}
        <circle
          cx={40 - ringAngle * 0.22}
          cy="64"
          r="7"
          fill={COLORS.mutexDark}
        />
        {/* Bell Dome */}
        <path
          d="M 40 18 C 24 18, 18 32, 16 48 L 10 58 Q 10 64 16 64 L 64 64 Q 70 64 70 58 L 64 48 C 62 32, 56 18, 40 18 Z"
          fill={COLORS.mutex}
        />
        {/* Highlight */}
        <path
          d="M 28 28 C 24 35, 23 44, 21 52"
          fill="none"
          stroke={COLORS.mutexLight}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Red ribbon bow */}
        <circle cx="40" cy="22" r="5" fill="#EF4444" />
        <ellipse cx="32" cy="21" rx="7" ry="4" fill="#EF4444" />
        <ellipse cx="48" cy="21" rx="7" ry="4" fill="#EF4444" />
      </g>
    </svg>
  );
};

export interface GiantPadlockProps {
  size?: number;
  color?: string;
  shackleColor?: string;
  style?: React.CSSProperties;
}

export const GiantPadlock: React.FC<GiantPadlockProps> = ({
  size = 240,
  color = '#64748B',
  shackleColor = '#94A3B8',
  style,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 220"
      style={{
        overflow: 'visible',
        filter: 'drop-shadow(0 24px 36px rgba(0,0,0,0.65))',
        ...style,
      }}
    >
      {/* Heavy Steel Shackle */}
      <path
        d="M 58 96 V 60 C 58 28, 142 28, 142 60 V 96"
        fill="none"
        stroke={shackleColor}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M 58 96 V 60 C 58 28, 142 28, 142 60 V 96"
        fill="none"
        stroke="#CBD5E1"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="44 180"
      />
      {/* Padlock Body */}
      <rect x="30" y="88" width="140" height="114" rx="22" fill={color} />
      {/* Dark lower half */}
      <path
        d="M 30 148 H 170 V 180 A 22 22 0 0 1 148 202 H 52 A 22 22 0 0 1 30 180 Z"
        fill="rgba(15,23,42,0.22)"
      />
      {/* Metallic edge sheen */}
      <rect
        x="42"
        y="98"
        width="16"
        height="86"
        rx="8"
        fill="rgba(255,255,255,0.16)"
      />
      {/* Rivets */}
      <circle cx="48" cy="106" r="4.5" fill="#334155" />
      <circle cx="152" cy="106" r="4.5" fill="#334155" />
      <circle cx="48" cy="184" r="4.5" fill="#334155" />
      <circle cx="152" cy="184" r="4.5" fill="#334155" />
      {/* Keyhole */}
      <circle cx="100" cy="136" r="15" fill="#0F172A" />
      <path d="M 92 144 L 88 174 H 112 L 108 144 Z" fill="#0F172A" />
    </svg>
  );
};

export interface WarningTriangleProps {
  size?: number;
}

export const WarningTriangle: React.FC<WarningTriangleProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path
      d="M 24 5 L 44 41 Q 45 43 42.5 43 H 5.5 Q 3 43 4 41 Z"
      fill={COLORS.mutex}
      stroke="#FEF08A"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <rect x="21.5" y="16" width="5" height="14" rx="2.5" fill="#0F172A" />
    <circle cx="24" cy="36" r="3" fill="#0F172A" />
  </svg>
);

export interface WorkshopChairProps {
  size?: number;
  facing?: 'right' | 'left';
  style?: React.CSSProperties;
}

export const WorkshopChair: React.FC<WorkshopChairProps> = ({
  size = 132,
  facing = 'left',
  style,
}) => {
  const flip = facing === 'left' ? -1 : 1;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-65 -65 130 130"
      style={{ overflow: 'visible', ...style }}
    >
      <g transform={`scale(${flip}, 1)`}>
        {/* Floor shadow */}
        <ellipse cx="0" cy="54" rx="38" ry="7" fill="rgba(0,0,0,0.35)" />
        {/* Back leg */}
        <rect x="-32" y="10" width="12" height="44" rx="5" fill={COLORS.woodDark} />
        {/* Front leg */}
        <rect x="20" y="12" width="12" height="42" rx="5" fill={COLORS.woodMid} />
        {/* Crossbar */}
        <rect x="-24" y="34" width="48" height="8" rx="4" fill={COLORS.woodDark} />
        {/* Backrest post & slat */}
        <rect x="-34" y="-52" width="14" height="68" rx="6" fill={COLORS.woodMid} />
        <rect x="-36" y="-44" width="18" height="24" rx="6" fill={COLORS.woodTop} />
        {/* Seat base */}
        <rect x="-34" y="4" width="70" height="14" rx="7" fill={COLORS.woodTop} />
        {/* Cozy red Christmas cushion */}
        <rect x="-28" y="-5" width="58" height="12" rx="6" fill="#DC2626" />
        <rect
          x="-22"
          y="-3"
          width="46"
          height="4"
          rx="2"
          fill="#F87171"
          opacity="0.5"
        />
      </g>
    </svg>
  );
};

export interface BadgePillProps {
  children: React.ReactNode;
  color?: string;
  bg?: string;
  borderColor?: string;
  fontSize?: number;
  style?: React.CSSProperties;
}

export const BadgePill: React.FC<BadgePillProps> = ({
  children,
  color = COLORS.text,
  bg = COLORS.surfaceElevated,
  borderColor = COLORS.border,
  fontSize = 26,
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding: '12px 26px',
      borderRadius: 999,
      backgroundColor: bg,
      border: `2.5px solid ${borderColor}`,
      color,
      fontFamily: FONT_FAMILY,
      fontSize,
      fontWeight: 800,
      letterSpacing: '-0.01em',
      boxShadow: '0 10px 28px rgba(0,0,0,0.32)',
      ...style,
    }}
  >
    {children}
  </div>
);
