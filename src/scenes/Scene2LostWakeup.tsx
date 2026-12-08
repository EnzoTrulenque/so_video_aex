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
  GiantPadlock,
  GiftBox,
  GiftSack,
  WarningTriangle,
} from '../components/Props';
import { SceneHeader } from '../components/SceneHeader';
import { BufferSlotItem, WorkbenchBuffer } from '../components/WorkbenchBuffer';
import { COLORS, FONT_FAMILY } from '../theme';

// Timeline milestones (local frames 0..840)
const SLOWMO_START = 175;
const GIFT1_FRAME = 225;
const BELL_START = 250;
const SLOWMO_END = 415;
const GIFT2_FRAME = 465;
const GIFT3_FRAME = 510;
const GIFT4_FRAME = 555;
const REJECT5_FRAME = 595;
const PRODUCER_SLEEP_FRAME = 635;
const PADLOCK_DROP_FRAME = 675;

export const Scene2LostWakeup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneFadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const sceneFadeOut = interpolate(frame, [826, 840], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Slow-motion atmospheric overlay opacity
  const slowMoOpacity = interpolate(
    frame,
    [SLOWMO_START - 10, SLOWMO_START + 12, SLOWMO_END - 14, SLOWMO_END + 8],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Consumer choreography
  const consumerWalkBack = interpolate(frame, [65, 130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const consumerX = interpolate(consumerWalkBack, [0, 1], [770, 848]);
  const consumerSlumped = frame >= 120;

  // Consumer yawn peaks before sitting down
  const consumerYawn = interpolate(
    frame,
    [45, 72, 100, 125],
    [0, 1, 0.9, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Consumer eyelids: slowly close to 0.86, FREEZE during slow-mo, then finish closing to 1.0!
  const consumerEyelids =
    frame < SLOWMO_START
      ? interpolate(frame, [105, SLOWMO_START], [0.1, 0.86], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame < SLOWMO_END
        ? 0.86
        : interpolate(frame, [SLOWMO_END, SLOWMO_END + 24], [0.86, 1], {
            extrapolateRight: 'clamp',
          });

  const consumerDeepSleep = frame >= SLOWMO_END + 20;
  // Freeze consumer animation frame during slow-mo so they look suspended in time!
  const consumerEffectiveFrame =
    frame < SLOWMO_START
      ? frame
      : frame < SLOWMO_END
        ? SLOWMO_START + (frame - SLOWMO_START) * 0.08
        : frame - (SLOWMO_END - SLOWMO_START) * 0.92;

  // Producer choreography
  let producerX = 155;
  let producerPose: 'idle' | 'run' | 'reach' | 'slump' = 'idle';
  let producerHolding: 'none' | 'gift' | 'bell' = 'none';
  let producerGiftVariant = 0;

  if (frame < SLOWMO_START) {
    // Offstage / waiting subtly on far left
    producerX = interpolate(frame, [0, SLOWMO_START], [-90, 95], {
      extrapolateRight: 'clamp',
    });
    producerHolding = 'gift';
  } else if (frame < GIFT1_FRAME) {
    // Enters calmly during slow-mo to place Gift #1
    const t = interpolate(frame, [SLOWMO_START, GIFT1_FRAME], [0, 1], {
      easing: Easing.out(Easing.cubic),
    });
    producerX = interpolate(t, [0, 1], [95, 255]);
    producerPose = 'run';
    producerHolding = 'gift';
    producerGiftVariant = 0;
  } else if (frame < SLOWMO_END) {
    // Stands by workbench and rings the Golden Christmas Bell!
    producerX = 255;
    producerPose = 'idle';
    producerHolding = frame >= BELL_START ? 'bell' : 'none';
  } else if (frame < PRODUCER_SLEEP_FRAME) {
    // Frantic cycles placing gifts #2, #3, #4, and attempting #5
    producerPose = 'run';
    if (frame < GIFT2_FRAME) {
      const t = (frame - SLOWMO_END) / (GIFT2_FRAME - SLOWMO_END);
      producerX = t < 0.4 ? interpolate(t, [0, 0.4], [255, 130]) : interpolate(t, [0.4, 1], [130, 270]);
      producerHolding = t >= 0.35 ? 'gift' : 'none';
      producerGiftVariant = 1;
    } else if (frame < GIFT3_FRAME) {
      const t = (frame - GIFT2_FRAME) / (GIFT3_FRAME - GIFT2_FRAME);
      producerX = t < 0.4 ? interpolate(t, [0, 0.4], [270, 125]) : interpolate(t, [0.4, 1], [125, 275]);
      producerHolding = t >= 0.35 ? 'gift' : 'none';
      producerGiftVariant = 2;
    } else if (frame < GIFT4_FRAME) {
      const t = (frame - GIFT3_FRAME) / (GIFT4_FRAME - GIFT3_FRAME);
      producerX = t < 0.4 ? interpolate(t, [0, 0.4], [275, 125]) : interpolate(t, [0.4, 1], [125, 275]);
      producerHolding = t >= 0.35 ? 'gift' : 'none';
      producerGiftVariant = 3;
    } else {
      // Brings 5th gift, hits full buffer wall, bounces back!
      const t = (frame - GIFT4_FRAME) / (PRODUCER_SLEEP_FRAME - GIFT4_FRAME);
      if (frame < REJECT5_FRAME) {
        producerX = interpolate(frame, [GIFT4_FRAME, REJECT5_FRAME], [130, 275], {
          extrapolateLeft: 'clamp',
        });
      } else {
        producerX = interpolate(
          frame,
          [REJECT5_FRAME, PRODUCER_SLEEP_FRAME],
          [275, 160],
          { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }
        );
      }
      producerHolding = 'gift';
      producerGiftVariant = 4;
      if (t > 0.65) producerPose = 'idle';
    }
  } else {
    // Producer collapses asleep on left side
    producerX = 160;
    producerPose = 'slump';
    producerHolding = 'none';
  }

  const producerExpression =
    frame >= PRODUCER_SLEEP_FRAME + 14
      ? 'sleeping'
      : frame >= PRODUCER_SLEEP_FRAME
        ? 'sleepy'
        : frame >= SLOWMO_END
          ? 'sweating'
          : 'focused';

  // Bell oscillation during slow-mo
  const bellRingAngle =
    frame >= BELL_START && frame < SLOWMO_END
      ? Math.sin((frame - BELL_START) * 0.42) * 28 *
        interpolate(frame, [BELL_START, BELL_START + 10, SLOWMO_END - 25, SLOWMO_END], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Workbench Buffer slots progression
  const slots: (BufferSlotItem | null)[] = [
    frame >= GIFT1_FRAME ? { variant: 0, addedAtFrame: GIFT1_FRAME } : null,
    frame >= GIFT2_FRAME ? { variant: 1, addedAtFrame: GIFT2_FRAME } : null,
    frame >= GIFT3_FRAME ? { variant: 2, addedAtFrame: GIFT3_FRAME } : null,
    frame >= GIFT4_FRAME ? { variant: 3, addedAtFrame: GIFT4_FRAME } : null,
  ];

  // Giant Padlock drop physics (Deadlock!)
  const padlockSpring =
    frame >= PADLOCK_DROP_FRAME
      ? spring({
          frame: frame - PADLOCK_DROP_FRAME,
          fps,
          config: { damping: 11, stiffness: 190, mass: 1.3 },
        })
      : 0;
  const padlockY = interpolate(padlockSpring, [0, 1], [-320, 795]);
  const deadlockThud =
    frame >= PADLOCK_DROP_FRAME + 9 && frame < PADLOCK_DROP_FRAME + 32
      ? Math.sin((frame - PADLOCK_DROP_FRAME - 9) * 1.9) *
        14 *
        interpolate(
          frame,
          [PADLOCK_DROP_FRAME + 9, PADLOCK_DROP_FRAME + 32],
          [1, 0],
          { extrapolateRight: 'clamp' }
        )
      : 0;

  const deadlockDim = interpolate(
    frame,
    [PADLOCK_DROP_FRAME, PADLOCK_DROP_FRAME + 22],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const deadlockBannerPop = spring({
    frame: Math.max(0, frame - (PADLOCK_DROP_FRAME + 14)),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  // Sound wave arc progress across top of consumer hat
  const waveT = interpolate(
    frame,
    [BELL_START + 6, SLOWMO_END - 18],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        opacity: sceneFadeIn * sceneFadeOut,
        transform: `translateY(${deadlockThud.toFixed(1)}px)`,
      }}
    >
      <SceneHeader
        kicker="O AVISO PERDIDO"
        title="O erro do Sleep / Wakeup"
        accentColor={COLORS.full}
        fontSize={54}
      />

      {/* Dramatic Slow-Motion Vignette Overlay */}
      {slowMoOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 55% 52%, rgba(234, 179, 8, 0.06) 25%, rgba(2, 6, 23, 0.62) 100%)',
            opacity: slowMoOpacity,
            pointerEvents: 'none',
            zIndex: 18,
          }}
        />
      )}

      {/* Slow-Mo Top Status Pill */}
      {slowMoOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 475,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: slowMoOpacity,
            zIndex: 35,
          }}
        >
          <BadgePill
            bg="rgba(15, 23, 42, 0.92)"
            borderColor={COLORS.mutex}
            color={COLORS.mutexLight}
            fontSize={24}
          >
            <svg width="24" height="24" viewBox="0 0 24 24">
              <circle
                cx="12"
                cy="12"
                r="10"
                fill="none"
                stroke={COLORS.mutex}
                strokeWidth="2.5"
              />
              <rect x="8.5" y="7.5" width="2.8" height="9" rx="1" fill={COLORS.mutex} />
              <rect x="13" y="7.5" width="2.8" height="9" rx="1" fill={COLORS.mutex} />
            </svg>
            <span>CÂMERA LENTA • 1ms ANTES DE DORMIR</span>
          </BadgePill>
        </div>
      )}

      {/* Floor Line */}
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

      {/* Workbench Buffer */}
      <div
        style={{
          position: 'absolute',
          top: 965,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 5,
        }}
      >
        <WorkbenchBuffer
          slots={slots}
          showCapacity
          fullAlert={frame >= REJECT5_FRAME && frame < PRODUCER_SLEEP_FRAME + 12}
          label="BANCADA"
        />
      </div>

      {/* Gift Sack on the right (Consumer leans against it!) */}
      <div
        style={{
          position: 'absolute',
          top: 1126,
          left: 888,
          zIndex: 6,
        }}
      >
        <GiftSack size={136} />
      </div>

      {/* 5th Gift dropped on left floor after Producer gives up */}
      {frame >= PRODUCER_SLEEP_FRAME && (
        <div
          style={{
            position: 'absolute',
            top: 1196,
            left: 215,
            transform: 'rotate(-14deg)',
            zIndex: 13,
          }}
        >
          <GiftBox variant={4} size={62} />
        </div>
      )}

      {/* Producer Elf (Blue, Left) */}
      <div
        style={{
          position: 'absolute',
          top: 1020,
          left: producerX - 105,
          zIndex: 12,
        }}
      >
        <ElfCharacter
          role="producer"
          facing="right"
          pose={producerPose}
          runSpeed={frame >= SLOWMO_END ? 2.1 : 1.1}
          expression={producerExpression}
          holding={producerHolding}
          giftVariant={producerGiftVariant}
          bellAngle={bellRingAngle}
          showZzz={frame >= PRODUCER_SLEEP_FRAME + 12}
          bounceAtFrame={frame >= REJECT5_FRAME ? REJECT5_FRAME : GIFT1_FRAME}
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
        }}
      >
        <ElfCharacter
          role="consumer"
          facing="left"
          pose={consumerSlumped ? 'slump' : 'idle'}
          expression={consumerDeepSleep ? 'sleeping' : 'sleepy'}
          eyelidProgress={consumerEyelids}
          yawnProgress={consumerYawn}
          showZzz={consumerDeepSleep || (frame >= 145 && frame < SLOWMO_START)}
          effectiveFrame={consumerEffectiveFrame}
          label="Embrulhador"
        />
      </div>

      {/* Focus ring around Consumer's almost-closed eyes during Freeze Frame */}
      {slowMoOpacity > 0.05 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 24,
            opacity: slowMoOpacity,
          }}
        >
          <circle
            cx={848}
            cy={1095}
            r={62 + Math.sin(frame * 0.16) * 5}
            fill="none"
            stroke={COLORS.consumer}
            strokeWidth="3.5"
            strokeDasharray="10 8"
          />
          <text
            x={872}
            y={996}
            fill={COLORS.consumerLight}
            fontFamily={FONT_FAMILY}
            fontWeight={800}
            fontSize={22}
            textAnchor="middle"
          >
            Olhos quase fechados!
          </text>
        </svg>
      )}

      {/* Golden Soundwaves flying RIGHT OVER the Consumer's hat & dissipating */}
      {frame >= BELL_START && frame < SLOWMO_END + 10 && (
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 26,
          }}
        >
          {/* Bell callout bubble above Producer */}
          <g
            transform="translate(265, 845)"
            opacity={interpolate(
              frame,
              [BELL_START, BELL_START + 12, SLOWMO_END - 15, SLOWMO_END],
              [0, 1, 1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            )}
          >
            <rect
              x="-128"
              y="-34"
              width="256"
              height="62"
              rx="31"
              fill={COLORS.mutex}
            />
            <polygon points="-14,28 14,28 0,44" fill={COLORS.mutex} />
            <text
              x="0"
              y="6"
              fill={COLORS.slateDark}
              fontFamily={FONT_FAMILY}
              fontWeight={900}
              fontSize={27}
              textAnchor="middle"
            >
              DING! ACORDA!
            </text>
          </g>

          {/* 3 Golden Sound Wave Arcs gliding overhead past Consumer's hat */}
          {[0, 1, 2].map((waveIdx) => {
            const localW = interpolate(
              waveT,
              [waveIdx * 0.14, 0.72 + waveIdx * 0.14],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            if (localW <= 0 || localW >= 1) return null;

            const wx = interpolate(localW, [0, 1], [340, 1020]);
            // Arcs gracefully above Consumer's hat (hat top is ~y=975)
            const wy = 920 - Math.sin(localW * Math.PI) * 90;
            const arcScale = interpolate(localW, [0, 1], [0.55, 1.5]);
            const waveOpacity = interpolate(
              localW,
              [0, 0.15, 0.65, 1],
              [0, 0.95, 0.85, 0]
            );

            return (
              <g
                key={waveIdx}
                transform={`translate(${wx.toFixed(1)}, ${wy.toFixed(1)}) scale(${arcScale.toFixed(2)})`}
                opacity={waveOpacity}
              >
                <path
                  d="M -12 -36 A 42 42 0 0 1 -12 36"
                  fill="none"
                  stroke={COLORS.mutex}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 6 -24 A 28 28 0 0 1 6 24"
                  fill="none"
                  stroke={COLORS.mutexLight}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Dissipated label on far right above Consumer */}
          {frame >= BELL_START + 68 && (
            <g
              opacity={interpolate(
                frame,
                [BELL_START + 68, BELL_START + 86, SLOWMO_END - 12, SLOWMO_END],
                [0, 1, 1, 0],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              )}
            >
              <text
                x={840}
                y={822}
                fill={COLORS.mutexLight}
                fontFamily={FONT_FAMILY}
                fontWeight={900}
                fontSize={28}
                textAnchor="middle"
              >
                Aviso se perdeu no ar...
              </text>
            </g>
          )}
        </svg>
      )}

      {/* Contextual Bottom Caption during Beats 1–3 */}
      {frame < PADLOCK_DROP_FRAME && (
        <div
          style={{
            position: 'absolute',
            top: 1375,
            left: 80,
            right: 80,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 25,
          }}
        >
          {frame < SLOWMO_START && (
            <BadgePill
              bg="rgba(30, 41, 59, 0.9)"
              borderColor={COLORS.consumer}
              color={COLORS.text}
              fontSize={27}
            >
              <span>Bancada vazia (0/4) ➔ Embrulhador vai cochilar</span>
            </BadgePill>
          )}

          {frame >= SLOWMO_START && frame < SLOWMO_END && (
            <BadgePill
              bg="rgba(30, 41, 59, 0.92)"
              borderColor={COLORS.mutex}
              color={COLORS.mutexLight}
              fontSize={26}
            >
              <span>Sino toca antes dele dormir ➔ Sinal ignorado!</span>
            </BadgePill>
          )}

          {frame >= SLOWMO_END && frame < REJECT5_FRAME && (
            <BadgePill
              bg="rgba(30, 41, 59, 0.9)"
              borderColor={COLORS.producer}
              color={COLORS.text}
              fontSize={26}
            >
              <span>Embrulhador dormiu! Fabricante enche a bancada...</span>
            </BadgePill>
          )}

          {frame >= REJECT5_FRAME && (
            <BadgePill
              bg="rgba(127, 29, 29, 0.9)"
              borderColor={COLORS.danger}
              color={COLORS.white}
              fontSize={27}
            >
              <WarningTriangle size={34} />
              <span>5º presente não cabe! Fabricante dorme também!</span>
            </BadgePill>
          )}
        </div>
      )}

      {/* DEADLOCK OVERLAY: Dimmer + Giant Gray Padlock + Banner */}
      {frame >= PADLOCK_DROP_FRAME && (
        <>
          <AbsoluteFill
            style={{
              backgroundColor: `rgba(2, 6, 23, ${deadlockDim * 0.52})`,
              pointerEvents: 'none',
              zIndex: 30,
            }}
          />

          {/* Giant Gray Padlock dropping over the workshop */}
          <div
            style={{
              position: 'absolute',
              top: padlockY,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 36,
            }}
          >
            <GiantPadlock size={265} />
          </div>

          {/* DEADLOCK (Natal Travado!) Banner */}
          <div
            style={{
              position: 'absolute',
              top: 1335,
              left: 0,
              right: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              transform: `scale(${interpolate(deadlockBannerPop, [0, 1], [0.55, 1])})`,
              opacity: interpolate(deadlockBannerPop, [0, 0.6], [0, 1], {
                extrapolateRight: 'clamp',
              }),
              zIndex: 40,
            }}
          >
            <BadgePill
              bg="rgba(127, 29, 29, 0.95)"
              borderColor={COLORS.danger}
              color={COLORS.white}
              fontSize={44}
              style={{
                padding: '16px 42px',
                boxShadow: `0 0 42px ${COLORS.dangerGlow}, 0 18px 40px rgba(0,0,0,0.55)`,
              }}
            >
              <WarningTriangle size={48} />
              <span>DEADLOCK</span>
            </BadgePill>

            <div
              style={{
                padding: '8px 26px',
                borderRadius: 999,
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                border: '2px solid #64748B',
                fontFamily: FONT_FAMILY,
                fontSize: 30,
                fontWeight: 800,
                color: '#E2E8F0',
              }}
            >
              Natal Travado! Os dois dormindo para sempre.
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
