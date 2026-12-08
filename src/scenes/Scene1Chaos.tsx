import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ElfCharacter } from '../components/ElfCharacter';
import {
  BadgePill,
  GiftBox,
  GiftSack,
  WarningTriangle,
} from '../components/Props';
import { SceneHeader } from '../components/SceneHeader';
import { WorkbenchBuffer } from '../components/WorkbenchBuffer';
import { COLORS, FONT_FAMILY } from '../theme';

const COLLISION_FRAME = 145;

const SMOKE_PUFFS = [
  { angle: -150, dist: 155, r: 44, delay: 0 },
  { angle: -110, dist: 185, r: 54, delay: 2 },
  { angle: -65, dist: 175, r: 48, delay: 1 },
  { angle: -25, dist: 150, r: 40, delay: 3 },
  { angle: 25, dist: 135, r: 36, delay: 2 },
  { angle: 145, dist: 140, r: 38, delay: 1 },
  { angle: -90, dist: 95, r: 62, delay: 0 },
];

export const Scene1Chaos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring for workbench & characters
  const stageEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  // Collision camera shake driven by spring oscillation
  const shakeSpring =
    frame >= COLLISION_FRAME
      ? spring({
          frame: frame - COLLISION_FRAME,
          fps,
          config: { damping: 5.5, stiffness: 360, mass: 0.6 },
        })
      : 1;

  const shakeDecay =
    frame >= COLLISION_FRAME
      ? interpolate(frame, [COLLISION_FRAME, COLLISION_FRAME + 50], [1, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  const shakeX =
    frame >= COLLISION_FRAME
      ? Math.sin((frame - COLLISION_FRAME) * 1.6) * 26 * shakeDecay * (1.2 - shakeSpring * 0.2)
      : 0;
  const shakeY =
    frame >= COLLISION_FRAME
      ? Math.cos((frame - COLLISION_FRAME) * 2.1) * 18 * shakeDecay
      : 0;

  // Elves running toward the same center slot (#2, index 1)
  const runProgress = interpolate(frame, [52, COLLISION_FRAME], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const bounceBack =
    frame >= COLLISION_FRAME
      ? spring({
          frame: frame - COLLISION_FRAME,
          fps,
          config: { damping: 11, stiffness: 150 },
        })
      : 0;

  const producerX =
    frame < COLLISION_FRAME
      ? interpolate(runProgress, [0, 1], [150, 410])
      : interpolate(bounceBack, [0, 1], [410, 310]);

  const consumerX =
    frame < COLLISION_FRAME
      ? interpolate(runProgress, [0, 1], [905, 625])
      : interpolate(bounceBack, [0, 1], [625, 735]);

  const isRunning = frame >= 52 && frame < COLLISION_FRAME;
  const isPanicking = frame >= COLLISION_FRAME - 14;

  // Flying spinning gift after collision
  const giftFlyT = interpolate(
    frame,
    [COLLISION_FRAME, COLLISION_FRAME + 72],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const flyingGiftX = interpolate(giftFlyT, [0, 1], [500, 610]);
  // Parabolic arc up then tumbling down
  const flyingGiftY =
    935 - 320 * Math.sin(giftFlyT * Math.PI) + giftFlyT * 110;
  const flyingGiftRot = interpolate(giftFlyT, [0, 1], [0, 565]);

  // Warning badge spring pop
  const badgePop = spring({
    frame: Math.max(0, frame - (COLLISION_FRAME + 12)),
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.75 },
  });

  // Smoke cloud animation
  const smokeT = interpolate(
    frame,
    [COLLISION_FRAME, COLLISION_FRAME + 75],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  // Subtle fade out at very end of scene (last 10 frames)
  const sceneExitOpacity = interpolate(frame, [288, 300], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ opacity: sceneExitOpacity }}>
      <SceneHeader
        kicker="OFICINA DO NOEL"
        title="Quando 2 duendes dividem a mesma bancada..."
        accentColor={COLORS.producer}
        fontSize={52}
      />

      {/* Main Workshop Stage with collision shake */}
      <AbsoluteFill
        style={{
          transform: `translate(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px)`,
        }}
      >
        {/* Floor horizon accent line */}
        <div
          style={{
            position: 'absolute',
            top: 1265,
            left: 84,
            right: 84,
            height: 4,
            borderRadius: 999,
            background:
              'linear-gradient(90deg, transparent 0%, #334155 18%, #334155 82%, transparent 100%)',
          }}
        />

        {/* Target Slot Indicator before collision */}
        {frame >= 40 && frame < COLLISION_FRAME + 4 && (
          <div
            style={{
              position: 'absolute',
              top: 840,
              left: 440,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: interpolate(frame, [40, 55], [0, 1], {
                extrapolateRight: 'clamp',
              }),
              transform: `translateY(${Math.sin(frame * 0.3) * 8}px)`,
              zIndex: 15,
            }}
          >
            <div
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                backgroundColor: COLORS.danger,
                color: COLORS.white,
                fontFamily: FONT_FAMILY,
                fontSize: 20,
                fontWeight: 900,
              }}
            >
              MESMO ESPAÇO!
            </div>
            <svg width="28" height="24" viewBox="0 0 28 24">
              <path d="M 14 22 L 4 6 H 24 Z" fill={COLORS.danger} />
            </svg>
          </div>
        )}

        {/* Central Wooden Workbench (Buffer) */}
        <div
          style={{
            position: 'absolute',
            top: 965,
            left: '50%',
            transform: `translateX(-50%) scale(${interpolate(stageEnter, [0, 1], [0.9, 1])})`,
            opacity: stageEnter,
            zIndex: 5,
          }}
        >
          <WorkbenchBuffer
            slots={[null, null, null, null]}
            highlightSlot={frame >= 42 ? 1 : null}
            highlightColor={COLORS.danger}
            showCapacity={false}
            label="BANCADA COMPARTILHADA"
          />
        </div>

        {/* Gift Sack on the right side */}
        <div
          style={{
            position: 'absolute',
            top: 1126,
            left: 888,
            zIndex: 4,
            opacity: stageEnter,
          }}
        >
          <GiftSack size={132} />
        </div>

        {/* Producer Elf (Ice-Blue, Left) */}
        <div
          style={{
            position: 'absolute',
            top: 1020,
            left: producerX - 105,
            zIndex: 12,
            opacity: stageEnter,
          }}
        >
          <ElfCharacter
            role="producer"
            facing="right"
            pose={isRunning ? 'run' : 'idle'}
            runSpeed={1.45}
            expression={isPanicking ? 'panic' : isRunning ? 'focused' : 'happy'}
            holding={frame < COLLISION_FRAME ? 'gift' : 'none'}
            giftVariant={0}
            bounceAtFrame={COLLISION_FRAME}
            swayImpulse={
              frame >= COLLISION_FRAME && frame < COLLISION_FRAME + 20 ? -0.9 : 0
            }
            label="Fabricante"
          />
        </div>

        {/* Consumer Elf (Orange, Right) */}
        <div
          style={{
            position: 'absolute',
            top: 1020,
            left: consumerX - 105,
            zIndex: 12,
            opacity: stageEnter,
          }}
        >
          <ElfCharacter
            role="consumer"
            facing="left"
            pose={isRunning ? 'run' : 'idle'}
            runSpeed={1.45}
            expression={isPanicking ? 'panic' : isRunning ? 'focused' : 'happy'}
            holding="none"
            bounceAtFrame={COLLISION_FRAME}
            swayImpulse={
              frame >= COLLISION_FRAME && frame < COLLISION_FRAME + 20 ? 0.9 : 0
            }
            label="Embrulhador"
          />
        </div>

        {/* Flying Spinning Gift Box upon collision */}
        {frame >= COLLISION_FRAME && (
          <div
            style={{
              position: 'absolute',
              left: flyingGiftX - 42,
              top: flyingGiftY - 42,
              transform: `rotate(${flyingGiftRot}deg) scale(${interpolate(giftFlyT, [0, 0.25, 1], [1.15, 1.25, 0.95])})`,
              zIndex: 25,
            }}
          >
            <GiftBox variant={0} size={86} />
          </div>
        )}

        {/* Cartoonish Smoke Clouds & Geometric Impact Burst */}
        {frame >= COLLISION_FRAME && smokeT < 1 && (
          <svg
            width={1080}
            height={1920}
            viewBox="0 0 1080 1920"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 22 }}
          >
            {/* Impact starburst rays (brief flash) */}
            {frame < COLLISION_FRAME + 24 && (
              <g
                transform="translate(520, 995)"
                opacity={interpolate(
                  frame,
                  [COLLISION_FRAME, COLLISION_FRAME + 24],
                  [1, 0]
                )}
              >
                {Array.from({ length: 10 }, (_, k) => {
                  const a = (k * Math.PI * 2) / 10;
                  const r1 = 42 + (frame - COLLISION_FRAME) * 2.5;
                  const r2 = 105 + (frame - COLLISION_FRAME) * 5.2;
                  return (
                    <line
                      key={k}
                      x1={Math.cos(a) * r1}
                      y1={Math.sin(a) * r1}
                      x2={Math.cos(a) * r2}
                      y2={Math.sin(a) * r2}
                      stroke={k % 2 === 0 ? COLORS.mutex : COLORS.danger}
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            )}

            {/* Cartoon Smoke Puffs */}
            {SMOKE_PUFFS.map((p, idx) => {
              const localT = interpolate(
                frame,
                [COLLISION_FRAME + p.delay, COLLISION_FRAME + p.delay + 62],
                [0, 1],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              );
              const rad = (p.angle * Math.PI) / 180;
              const cx = 520 + Math.cos(rad) * p.dist * Easing.out(Easing.cubic)(localT);
              const cy = 995 + Math.sin(rad) * p.dist * Easing.out(Easing.cubic)(localT);
              const r = p.r * interpolate(localT, [0, 0.35, 1], [0.3, 1.15, 0.75]);
              const op = interpolate(localT, [0, 0.18, 0.65, 1], [0, 0.92, 0.65, 0]);
              return (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={idx % 2 === 0 ? '#E2E8F0' : '#CBD5E1'}
                  opacity={op}
                />
              );
            })}
          </svg>
        )}

        {/* Warning Badge: Condição de Corrida */}
        {frame >= COLLISION_FRAME + 12 && (
          <div
            style={{
              position: 'absolute',
              top: 1365,
              left: 0,
              right: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              transform: `scale(${interpolate(badgePop, [0, 1], [0.5, 1])})`,
              opacity: interpolate(badgePop, [0, 0.6], [0, 1], {
                extrapolateRight: 'clamp',
              }),
              zIndex: 35,
            }}
          >
            <BadgePill
              bg="rgba(127, 29, 29, 0.92)"
              borderColor={COLORS.danger}
              color={COLORS.white}
              fontSize={38}
              style={{
                padding: '16px 34px',
                boxShadow: `0 0 36px ${COLORS.dangerGlow}, 0 14px 32px rgba(0,0,0,0.45)`,
              }}
            >
              <WarningTriangle size={46} />
              <span>Condição de Corrida</span>
            </BadgePill>

            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 27,
                fontWeight: 700,
                color: COLORS.textSoft,
              }}
            >
              Os dois mexem na bancada ao mesmo tempo!
            </div>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
