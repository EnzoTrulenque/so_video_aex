import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../theme';
import { ChristmasBell, GiftBox, GoldenKey } from './Props';

export type ElfRole = 'producer' | 'consumer' | 'custom';

export type ElfExpression =
  | 'happy'
  | 'neutral'
  | 'focused'
  | 'panic'
  | 'sleepy'
  | 'sleeping'
  | 'sweating';

export type ElfPose = 'idle' | 'run' | 'reach' | 'slump' | 'sit';

export type ElfHolding =
  | 'none'
  | 'gift'
  | 'bell'
  | 'key'
  | 'quill'
  | 'fork-left'
  | 'forks-both';

export interface ElfCharacterProps {
  role?: ElfRole;
  primaryColor?: string;
  darkColor?: string;
  expression?: ElfExpression;
  pose?: ElfPose;
  facing?: 'right' | 'left';
  holding?: ElfHolding;
  giftVariant?: number;
  glasses?: boolean;
  /** 0 = eyes wide open, 1 = heavy eyelids completely closed */
  eyelidProgress?: number;
  /** 0..1 yawn mouth openness */
  yawnProgress?: number;
  /** Whether to show floating Zzz bubbles */
  showZzz?: boolean;
  /** Optional frame timestamp when a sudden action happens to trigger spring pompom bounce */
  bounceAtFrame?: number;
  /** Extra horizontal impulse for hat pompom sway (-1..1) */
  swayImpulse?: number;
  /** Speed multiplier for running leg/arm cycle */
  runSpeed?: number;
  /** Bell swing angle when holding='bell' */
  bellAngle?: number;
  /** Scale of the entire character */
  scale?: number;
  /** Optional role pill below character */
  label?: string;
  /** Freeze/slow animations using custom frame */
  effectiveFrame?: number;
  style?: React.CSSProperties;
}

export const ElfCharacter: React.FC<ElfCharacterProps> = ({
  role = 'producer',
  primaryColor,
  darkColor,
  expression = 'happy',
  pose = 'idle',
  facing = 'right',
  holding = 'none',
  giftVariant = 0,
  glasses = false,
  eyelidProgress,
  yawnProgress = 0,
  showZzz = false,
  bounceAtFrame = 0,
  swayImpulse = 0,
  runSpeed = 1,
  bellAngle = 0,
  scale = 1,
  label,
  effectiveFrame,
  style,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = effectiveFrame ?? rawFrame;
  const { fps } = useVideoConfig();

  const outfit =
    primaryColor ??
    (role === 'producer'
      ? COLORS.producer
      : role === 'consumer'
        ? COLORS.consumer
        : COLORS.empty);

  const outfitDark =
    darkColor ??
    (role === 'producer'
      ? COLORS.producerDark
      : role === 'consumer'
        ? COLORS.consumerDark
        : COLORS.emptyDark);

  // Spring physics for the elf hat tip & pompom!
  const pompomSpring = spring({
    frame: Math.max(0, frame - bounceAtFrame),
    fps,
    config: { damping: 7, stiffness: 190, mass: 0.7 },
  });

  // Natural continuous springy oscillation + reaction impulse
  const idleBob = Math.sin(frame * 0.09) * 3.5;
  const runCycle =
    pose === 'run' ? Math.sin(frame * 0.42 * runSpeed) : 0;
  const runBounce =
    pose === 'run' ? Math.abs(Math.sin(frame * 0.42 * runSpeed)) * -9 : 0;

  const pompomSpringOvershoot = (1 - pompomSpring) * 18;
  const pompomSwayX =
    swayImpulse * 22 +
    Math.sin(frame * 0.13) * 5 +
    (pose === 'run' ? -10 + runCycle * 6 : 0) +
    (expression === 'panic' ? Math.sin(frame * 0.9) * 7 : 0) +
    pompomSpringOvershoot;

  const pompomSwayY =
    Math.cos(frame * 0.13) * 3 +
    (pose === 'run' ? Math.abs(runCycle) * -5 : 0) -
    Math.abs(pompomSpringOvershoot) * 0.35;

  // Breathing & slump posture
  const isSleeping = expression === 'sleeping';
  const breath = isSleeping ? Math.sin(frame * 0.06) * 2.2 : Math.sin(frame * 0.08) * 1.2;
  const headTilt =
    pose === 'slump'
      ? 14
      : expression === 'sleepy'
        ? 6 + Math.sin(frame * 0.06) * 3
        : expression === 'panic'
          ? Math.sin(frame * 0.8) * 5
          : pose === 'run'
            ? 8
            : 0;

  const bodyLean =
    pose === 'run' ? 10 : pose === 'reach' ? 7 : pose === 'slump' ? -10 : 0;

  // Determine eyelid closure 0..1
  const lidClose =
    eyelidProgress !== undefined
      ? Math.max(0, Math.min(1, eyelidProgress))
      : expression === 'sleeping'
        ? 1
        : expression === 'sleepy'
          ? 0.55 + Math.sin(frame * 0.07) * 0.12
          : 0;

  // Arm angles
  const backArmAngle =
    pose === 'run'
      ? -38 * runCycle
      : holding === 'gift'
        ? -26
        : holding === 'forks-both'
          ? -48
          : pose === 'slump'
            ? 24
            : 12;

  const frontArmAngle =
    pose === 'run'
      ? 38 * runCycle
      : pose === 'reach'
        ? -62
        : holding === 'gift'
          ? -36
          : holding === 'bell'
            ? -78 + bellAngle * 0.45
            : holding === 'key'
              ? -54
              : holding === 'quill'
                ? -48
                : holding === 'fork-left' || holding === 'forks-both'
                  ? -48
                  : pose === 'slump'
                    ? 18
                    : -8;

  // Leg angles
  const leg1Angle =
    pose === 'run' ? 34 * runCycle : pose === 'sit' ? -72 : pose === 'slump' ? -58 : 0;
  const leg2Angle =
    pose === 'run' ? -34 * runCycle : pose === 'sit' ? -64 : pose === 'slump' ? -44 : 0;

  // Sweat drop animation (sweating expression)
  const sweatT = (frame % 44) / 44;
  const sweatY = interpolate(sweatT, [0, 0.85, 1], [-58, -32, -26]);
  const sweatOpacity = interpolate(sweatT, [0, 0.15, 0.78, 1], [0, 1, 1, 0]);

  // Panic pupil jitter
  const panicJitterX = expression === 'panic' ? Math.sin(frame * 1.7) * 1.8 : 0;
  const panicJitterY = expression === 'panic' ? Math.cos(frame * 2.1) * 1.4 : 0;

  const flip = facing === 'left' ? -1 : 1;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `scale(${scale})`,
        transformOrigin: 'center bottom',
        ...style,
      }}
    >
      <svg
        width={210}
        height={250}
        viewBox="-105 -140 210 250"
        style={{ overflow: 'visible' }}
      >
        {/* Ground shadow */}
        <ellipse
          cx="0"
          cy="94"
          rx={pose === 'slump' ? 46 : 36}
          ry="8"
          fill="rgba(0,0,0,0.34)"
        />

        {/* Character Group with horizontal flip & bounce */}
        <g transform={`translate(0, ${runBounce.toFixed(1)}) scale(${flip}, 1)`}>
          <g transform={`rotate(${bodyLean} 0 40)`}>
            {/* Back Leg */}
            <g transform={`translate(-10, 44) rotate(${leg2Angle})`}>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="40"
                stroke={outfitDark}
                strokeWidth="15"
                strokeLinecap="round"
              />
              {/* Elf Shoe */}
              <path
                d="M -6 38 H 14 Q 20 38 18 32"
                fill="none"
                stroke="#0F172A"
                strokeWidth="11"
                strokeLinecap="round"
              />
            </g>

            {/* Front Leg */}
            <g transform={`translate(10, 44) rotate(${leg1Angle})`}>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="40"
                stroke={outfit}
                strokeWidth="15"
                strokeLinecap="round"
              />
              {/* Elf Shoe */}
              <path
                d="M -6 38 H 14 Q 20 38 18 32"
                fill="none"
                stroke="#1E293B"
                strokeWidth="11"
                strokeLinecap="round"
              />
            </g>

            {/* Back Arm */}
            <g transform={`translate(-18, -4) rotate(${backArmAngle})`}>
              <line
                x1="0"
                y1="0"
                x2="-8"
                y2="34"
                stroke={outfitDark}
                strokeWidth="13"
                strokeLinecap="round"
              />
              <circle cx="-8" cy="36" r="7" fill={COLORS.skin} />
              {holding === 'forks-both' && (
                <g transform="translate(-14, 14) rotate(-25)">
                  <line
                    x1="0"
                    y1="20"
                    x2="0"
                    y2="-14"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M -6 -14 V -24 M 0 -14 V -25 M 6 -14 V -24 M -6 -14 H 6"
                    stroke="#E2E8F0"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>

            {/* Rounded Pill Torso */}
            <g transform={`translate(0, ${breath.toFixed(2)})`}>
              <rect
                x="-26"
                y="-16"
                width="52"
                height="68"
                rx="26"
                fill={outfit}
              />
              {/* Festive White Jagged Elf Collar */}
              <path
                d="M -22 -10 L -12 3 L 0 -5 L 12 3 L 22 -10 Z"
                fill={COLORS.white}
                opacity="0.95"
              />
              {/* Belt */}
              <rect x="-26" y="24" width="52" height="10" rx="4" fill="#0F172A" />
              {/* Gold Belt Buckle */}
              <rect
                x="-8"
                y="22"
                width="16"
                height="14"
                rx="3.5"
                fill="none"
                stroke={COLORS.mutex}
                strokeWidth="3.5"
              />
              {/* Festive Button */}
              <circle cx="0" cy="11" r="3.5" fill={COLORS.white} opacity="0.9" />
            </g>

            {/* HEAD + POINTY EARS + HAT */}
            <g
              transform={`translate(0, ${(-48 + idleBob * 0.4 + breath).toFixed(2)}) rotate(${headTilt})`}
            >
              {/* Pointy Geometric Elf Ears */}
              <polygon points="-28,-2 -50,-14 -30,11" fill={COLORS.skinShadow} />
              <polygon points="28,-2 50,-14 30,11" fill={COLORS.skin} />

              {/* Circular Head */}
              <circle cx="0" cy="0" r="33" fill={COLORS.skin} />

              {/* Subtle Rosy Cheeks */}
              <ellipse
                cx="-16"
                cy="9"
                rx="5.5"
                ry="3.2"
                fill="#FB7185"
                opacity="0.45"
              />
              <ellipse
                cx="18"
                cy="9"
                rx="5.5"
                ry="3.2"
                fill="#FB7185"
                opacity="0.45"
              />

              {/* EYES & EYEBROWS */}
              {expression === 'panic' ? (
                <g>
                  {/* Bulging wide panic eyes */}
                  <circle
                    cx="-9"
                    cy="-2"
                    r="10.5"
                    fill={COLORS.white}
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="13"
                    cy="-2"
                    r="10.5"
                    fill={COLORS.white}
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  {/* Tiny trembling pupils */}
                  <circle
                    cx={-8 + panicJitterX}
                    cy={-2 + panicJitterY}
                    r="3.2"
                    fill="#0F172A"
                  />
                  <circle
                    cx={14 + panicJitterX}
                    cy={-2 + panicJitterY}
                    r="3.2"
                    fill="#0F172A"
                  />
                  {/* High shocked eyebrows */}
                  <path
                    d="M -18 -16 Q -10 -22 -2 -16"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 5 -16 Q 13 -22 21 -16"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              ) : lidClose >= 0.96 ? (
                <g>
                  {/* Peaceful closed sleeping eyes */}
                  <path
                    d="M -16 0 Q -10 7 -3 0"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 6 0 Q 12 7 19 0"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <g>
                  {/* Normal/Focused/Sleepy/Sweating eyes */}
                  <circle cx="-10" cy="-2" r="5.5" fill="#0F172A" />
                  <circle cx="12" cy="-2" r="5.5" fill="#0F172A" />
                  {/* Eye sparkles */}
                  {lidClose < 0.45 && (
                    <>
                      <circle cx="-8.2" cy="-4" r="1.9" fill={COLORS.white} />
                      <circle cx="13.8" cy="-4" r="1.9" fill={COLORS.white} />
                    </>
                  )}
                  {/* Heavy drooping eyelids controlled by eyelidProgress */}
                  {lidClose > 0.02 && (
                    <>
                      <rect
                        x="-17"
                        y="-9"
                        width="14"
                        height={14 * lidClose}
                        rx="3"
                        fill={COLORS.skin}
                      />
                      <line
                        x1="-16"
                        y1={-9 + 14 * lidClose}
                        x2="-4"
                        y2={-9 + 14 * lidClose}
                        stroke="#0F172A"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <rect
                        x="5"
                        y="-9"
                        width="14"
                        height={14 * lidClose}
                        rx="3"
                        fill={COLORS.skin}
                      />
                      <line
                        x1="6"
                        y1={-9 + 14 * lidClose}
                        x2="18"
                        y2={-9 + 14 * lidClose}
                        stroke="#0F172A"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {/* Determined/stressed eyebrows for sweating */}
                  {expression === 'sweating' && (
                    <>
                      <line
                        x1="-17"
                        y1="-12"
                        x2="-4"
                        y2="-8"
                        stroke="#0F172A"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="19"
                        y1="-12"
                        x2="6"
                        y2="-8"
                        stroke="#0F172A"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                </g>
              )}

              {/* Optional Glasses (e.g. Readers in Scene 5) */}
              {glasses && (
                <g stroke="#0F172A" strokeWidth="2.8" fill="rgba(255,255,255,0.22)">
                  <circle cx="-10" cy="-2" r="9.5" />
                  <circle cx="12" cy="-2" r="9.5" />
                  <line x1="-0.5" y1="-2" x2="2.5" y2="-2" />
                </g>
              )}

              {/* MOUTH */}
              {expression === 'panic' ? (
                <ellipse cx="2" cy="16" rx="7.5" ry="9.5" fill="#0F172A" />
              ) : yawnProgress > 0.05 ? (
                <ellipse
                  cx="2"
                  cy="16"
                  rx={4 + yawnProgress * 6}
                  ry={3 + yawnProgress * 8.5}
                  fill="#0F172A"
                />
              ) : expression === 'sleeping' ? (
                <circle cx="2" cy="15" r="3.6" fill="#0F172A" opacity="0.7" />
              ) : expression === 'sweating' ? (
                <path
                  d="M -6 16 Q 2 11 10 16"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ) : expression === 'focused' ? (
                <path
                  d="M -5 14 Q 2 18 9 14"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M -8 12 Q 2 22 12 12"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              )}

              {/* Animated Sweat Drop 💧 */}
              {expression === 'sweating' && (
                <g
                  transform={`translate(24, ${sweatY.toFixed(1)})`}
                  opacity={sweatOpacity}
                >
                  <path
                    d="M 0 -10 C 6 -2, 8 4, 8 7 A 8 8 0 1 1 -8 7 C -8 4, -6 -2, 0 -10 Z"
                    fill="#38BDF8"
                    stroke="#E0F2FE"
                    strokeWidth="1.6"
                  />
                  <circle cx="-2.5" cy="5.5" r="2" fill="#FFFFFF" opacity="0.85" />
                </g>
              )}

              {/* ELF HAT WITH SPRING POMPOM */}
              <g transform="translate(0, -18)">
                {/* Conical Hat Body curving smoothly to spring pompom tip */}
                <path
                  d={`M -32 4 Q -14 -42, ${(-14 + pompomSwayX * 0.72).toFixed(1)} ${(-56 + pompomSwayY).toFixed(1)} Q 16 -36, 32 4 Z`}
                  fill={outfit}
                />
                {/* Darker fold shadow */}
                <path
                  d={`M 6 4 Q 10 -24, ${(-14 + pompomSwayX * 0.72).toFixed(1)} ${(-56 + pompomSwayY).toFixed(1)} Q 22 -30, 32 4 Z`}
                  fill={outfitDark}
                  opacity="0.35"
                />
                {/* White Fluffy Hat Brim */}
                <rect
                  x="-36"
                  y="-4"
                  width="72"
                  height="15"
                  rx="7.5"
                  fill={COLORS.white}
                />
                {/* Spring-animated Pompom */}
                <circle
                  cx={(-14 + pompomSwayX * 0.85).toFixed(1)}
                  cy={(-58 + pompomSwayY).toFixed(1)}
                  r="10.5"
                  fill={COLORS.white}
                />
              </g>
            </g>

            {/* Front Arm + Held Props */}
            <g transform={`translate(18, -4) rotate(${frontArmAngle})`}>
              <line
                x1="0"
                y1="0"
                x2="10"
                y2="34"
                stroke={outfit}
                strokeWidth="13"
                strokeLinecap="round"
              />
              <circle cx="10" cy="36" r="7" fill={COLORS.skin} />

              {/* Held Gift Box */}
              {holding === 'gift' && (
                <g transform={`translate(-8, 12) rotate(${-frontArmAngle})`}>
                  <GiftBox variant={giftVariant} size={56} />
                </g>
              )}

              {/* Held Christmas Bell */}
              {holding === 'bell' && (
                <g transform={`translate(-14, 16) rotate(${-frontArmAngle})`}>
                  <ChristmasBell size={56} ringAngle={bellAngle} />
                </g>
              )}

              {/* Held Golden Mutex Key */}
              {holding === 'key' && (
                <g transform={`translate(-6, 16) rotate(${-frontArmAngle - 15})`}>
                  <GoldenKey size={54} glow />
                </g>
              )}

              {/* Held Golden Quill (Scene 5 Writer) */}
              {holding === 'quill' && (
                <g transform={`translate(8, 30) rotate(${-frontArmAngle - 35})`}>
                  <path
                    d="M 0 0 Q 12 -24 34 -40 Q 22 -14 4 4 Z"
                    fill={COLORS.mutex}
                    stroke={COLORS.mutexLight}
                    strokeWidth="2"
                  />
                  <line
                    x1="0"
                    y1="0"
                    x2="-6"
                    y2="10"
                    stroke="#F8FAFC"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Held Fork (Scene 5 Philosophers) */}
              {(holding === 'fork-left' || holding === 'forks-both') && (
                <g transform={`translate(12, 24) rotate(${-frontArmAngle + 15})`}>
                  <line
                    x1="0"
                    y1="14"
                    x2="0"
                    y2="-18"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M -6 -18 V -28 M 0 -18 V -29 M 6 -18 V -28 M -6 -18 H 6"
                    stroke="#E2E8F0"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          </g>
        </g>

        {/* Floating Animated "Zzz" Bubbles (never flipped so text stays legible!) */}
        {showZzz && (
          <g>
            {[0, 1, 2].map((i) => {
              const cycle = ((frame + i * 28) % 84) / 84;
              const y = interpolate(cycle, [0, 1], [-88, -158]);
              const x =
                (facing === 'right' ? 28 : -28) +
                Math.sin(cycle * Math.PI * 2 + i) * 10 +
                i * (facing === 'right' ? 12 : -12);
              const opacity = interpolate(
                cycle,
                [0, 0.2, 0.72, 1],
                [0, 0.95, 0.95, 0]
              );
              const fontSize = 18 + i * 6;
              return (
                <text
                  key={i}
                  x={x}
                  y={y}
                  fill="#BAE6FD"
                  fontFamily={FONT_FAMILY}
                  fontWeight={900}
                  fontSize={fontSize}
                  opacity={opacity}
                  textAnchor="middle"
                >
                  Z
                </text>
              );
            })}
          </g>
        )}
      </svg>

      {label && (
        <div
          style={{
            marginTop: -6,
            padding: '6px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `2px solid ${outfit}`,
            color: outfit,
            fontFamily: FONT_FAMILY,
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: '0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
