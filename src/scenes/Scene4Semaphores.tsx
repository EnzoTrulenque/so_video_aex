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
import { MutexGate, MutexGateState } from '../components/MutexGate';
import { BadgePill, GiftSack, GoldenKey } from '../components/Props';
import { SceneHeader } from '../components/SceneHeader';
import { SemaphoreBoard } from '../components/SemaphoreBoard';
import { BufferSlotItem, WorkbenchBuffer } from '../components/WorkbenchBuffer';
import { COLORS, FONT_FAMILY } from '../theme';

// Producer timeline (local frames 0..660)
const P_TOKEN_START = 95;
const P_TOKEN_DONE = 140;
const P_KEY_START = 158;
const P_KEY_HAS = 195;
const P_PLACE_GIFT = 248;
const P_KEY_RETURN_START = 278;
const P_KEY_RETURNED = 312;
const P_FULL_UP_START = 328;
const P_FULL_UP_DONE = 368;

// Consumer mirror timeline (shows zero lost wakeup!)
const C_TOKEN_START = 412;
const C_TOKEN_DONE = 452;
const C_KEY_START = 466;
const C_KEY_HAS = 500;
const C_TAKE_GIFT = 542;
const C_KEY_RETURN_START = 562;
const C_KEY_RETURNED = 592;
const C_EMPTY_UP_START = 602;
const C_EMPTY_UP_DONE = 634;

export const Scene4Semaphores: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneFadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const sceneFadeOut = interpolate(frame, [646, 660], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const boardEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  // Semaphore numeric values
  const emptyCount =
    frame < P_TOKEN_START + 10
      ? 4
      : frame < C_EMPTY_UP_DONE - 4
        ? 3
        : 4;

  const fullCount =
    frame < P_FULL_UP_DONE - 4
      ? 0
      : frame < C_TOKEN_START + 10
        ? 1
        : 0;

  // Pulse triggers
  const emptyPulseAt =
    frame >= C_EMPTY_UP_DONE - 4
      ? C_EMPTY_UP_DONE - 4
      : frame >= P_TOKEN_START + 10
        ? P_TOKEN_START + 10
        : -100;

  const fullPulseAt =
    frame >= C_TOKEN_START + 10
      ? C_TOKEN_START + 10
      : frame >= P_FULL_UP_DONE - 4
        ? P_FULL_UP_DONE - 4
        : -100;

  const highlightBoard: 'none' | 'empty' | 'full' =
    (frame >= P_TOKEN_START && frame < P_KEY_START) ||
    (frame >= C_EMPTY_UP_START && frame < C_EMPTY_UP_DONE + 20)
      ? 'empty'
      : (frame >= P_FULL_UP_START && frame < C_TOKEN_START) ||
          (frame >= C_TOKEN_START && frame < C_KEY_START)
        ? 'full'
        : 'none';

  // Active step in the 2-step banner ("1º Pega ficha no placar ➔ 2º Pega a chave Mutex")
  const activeStep: 0 | 1 | 2 =
    (frame >= P_TOKEN_START && frame < P_KEY_START) ||
    (frame >= C_TOKEN_START && frame < C_KEY_START)
      ? 1
      : (frame >= P_KEY_START && frame < P_KEY_RETURNED) ||
          (frame >= C_KEY_START && frame < C_KEY_RETURNED)
        ? 2
        : 0;

  // Mutex Gate State
  let gateState: MutexGateState = 'idle';
  let stateChangedAt = 0;
  if (frame >= P_KEY_HAS && frame < P_KEY_RETURNED) {
    gateState = 'producer';
    stateChangedAt = P_KEY_HAS;
  } else if (frame >= P_KEY_RETURNED && frame < C_KEY_HAS) {
    gateState = 'idle';
    stateChangedAt = P_KEY_RETURNED;
  } else if (frame >= C_KEY_HAS && frame < C_KEY_RETURNED) {
    gateState = 'consumer';
    stateChangedAt = C_KEY_HAS;
  } else if (frame >= C_KEY_RETURNED) {
    gateState = 'idle';
    stateChangedAt = C_KEY_RETURNED;
  }

  // Producer X
  let producerX = 160;
  if (frame >= P_KEY_START && frame < P_KEY_RETURN_START) {
    producerX = interpolate(frame, [P_KEY_START, P_KEY_HAS + 18], [160, 275], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  } else if (frame >= P_KEY_RETURN_START && frame < P_FULL_UP_START) {
    producerX = interpolate(frame, [P_KEY_RETURN_START, P_KEY_RETURNED + 10], [275, 160], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  }

  // Consumer X
  let consumerX = 838;
  if (frame >= C_KEY_START && frame < C_KEY_RETURN_START) {
    consumerX = interpolate(frame, [C_KEY_START, C_KEY_HAS + 18], [838, 742], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  } else if (frame >= C_KEY_RETURN_START) {
    consumerX = interpolate(frame, [C_KEY_RETURN_START, C_KEY_RETURNED + 10], [742, 838], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  }

  // Workbench slot state
  const hasGift = frame >= P_PLACE_GIFT && frame < C_TAKE_GIFT;
  const slots: (BufferSlotItem | null)[] = [
    hasGift ? { variant: 1, addedAtFrame: P_PLACE_GIFT } : null,
    null,
    null,
    null,
  ];

  // Flying Token Chip (Green or Amber)
  let flyingToken: { x: number; y: number; color: string; light: string } | null = null;
  if (frame >= P_TOKEN_START && frame < P_TOKEN_DONE) {
    const t = interpolate(frame, [P_TOKEN_START, P_TOKEN_DONE], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingToken = {
      x: interpolate(t, [0, 1], [310, 185]),
      y: interpolate(t, [0, 1], [635, 1085]) - Math.sin(t * Math.PI) * 55,
      color: COLORS.empty,
      light: COLORS.emptyLight,
    };
  } else if (frame >= P_FULL_UP_START && frame < P_FULL_UP_DONE) {
    const t = interpolate(frame, [P_FULL_UP_START, P_FULL_UP_DONE], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingToken = {
      x: interpolate(t, [0, 1], [210, 750]),
      y: interpolate(t, [0, 1], [1065, 635]) - Math.sin(t * Math.PI) * 80,
      color: COLORS.full,
      light: COLORS.fullLight,
    };
  } else if (frame >= C_TOKEN_START && frame < C_TOKEN_DONE) {
    const t = interpolate(frame, [C_TOKEN_START, C_TOKEN_DONE], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingToken = {
      x: interpolate(t, [0, 1], [750, 820]),
      y: interpolate(t, [0, 1], [635, 1085]) - Math.sin(t * Math.PI) * 55,
      color: COLORS.full,
      light: COLORS.fullLight,
    };
  } else if (frame >= C_EMPTY_UP_START && frame < C_EMPTY_UP_DONE) {
    const t = interpolate(frame, [C_EMPTY_UP_START, C_EMPTY_UP_DONE], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingToken = {
      x: interpolate(t, [0, 1], [810, 310]),
      y: interpolate(t, [0, 1], [1065, 635]) - Math.sin(t * Math.PI) * 80,
      color: COLORS.empty,
      light: COLORS.emptyLight,
    };
  }

  // Flying Golden Key
  const hookX = 468;
  const hookY = 958;
  let flyingKeyPos: { x: number; y: number } | null = null;
  if (frame >= P_KEY_START && frame < P_KEY_HAS) {
    const t = interpolate(frame, [P_KEY_START, P_KEY_HAS], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [hookX, 275]),
      y: interpolate(t, [0, 1], [hookY, 1050]) - Math.sin(t * Math.PI) * 55,
    };
  } else if (frame >= P_KEY_HAS && frame < P_KEY_RETURN_START) {
    flyingKeyPos = { x: 295, y: 1012 + Math.sin(frame * 0.14) * 5 };
  } else if (frame >= P_KEY_RETURN_START && frame < P_KEY_RETURNED) {
    const t = interpolate(frame, [P_KEY_RETURN_START, P_KEY_RETURNED], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [275, hookX]),
      y: interpolate(t, [0, 1], [1050, hookY]) - Math.sin(t * Math.PI) * 55,
    };
  } else if (frame >= C_KEY_START && frame < C_KEY_HAS) {
    const t = interpolate(frame, [C_KEY_START, C_KEY_HAS], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [hookX, 750]),
      y: interpolate(t, [0, 1], [hookY, 1050]) - Math.sin(t * Math.PI) * 55,
    };
  } else if (frame >= C_KEY_HAS && frame < C_KEY_RETURN_START) {
    flyingKeyPos = { x: 745, y: 1012 + Math.sin(frame * 0.14) * 5 };
  } else if (frame >= C_KEY_RETURN_START && frame < C_KEY_RETURNED) {
    const t = interpolate(frame, [C_KEY_RETURN_START, C_KEY_RETURNED], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [750, hookX]),
      y: interpolate(t, [0, 1], [1050, hookY]) - Math.sin(t * Math.PI) * 55,
    };
  }

  const hideHookKey =
    (frame >= P_KEY_START && frame < P_KEY_RETURNED) ||
    (frame >= C_KEY_START && frame < C_KEY_RETURNED);

  // Bottom narrative pill
  let statusText = 'Os placares contam vagas e presentes — nada se perde!';
  let statusColor: string = COLORS.empty;
  if (frame >= P_TOKEN_START && frame < P_KEY_START) {
    statusText = '1º Consome 1 ficha verde (Vagas: 4 ➔ 3)';
    statusColor = COLORS.empty;
  } else if (frame >= P_KEY_START && frame < P_KEY_RETURNED) {
    statusText = '2º Pega a chave Mutex, coloca o presente e devolve';
    statusColor = COLORS.mutex;
  } else if (frame >= P_FULL_UP_START && frame < C_TOKEN_START) {
    statusText = 'Vira 1 ficha âmbar (Presentes Prontos: 0 ➔ 1)!';
    statusColor = COLORS.full;
  } else if (frame >= C_TOKEN_START && frame < C_EMPTY_UP_START) {
    statusText = 'Embrulhador pega a ficha âmbar ➔ chave ➔ retira!';
    statusColor = COLORS.consumer;
  } else if (frame >= C_EMPTY_UP_START) {
    statusText = 'Ficha guardada no placar = Zero aviso perdido!';
    statusColor = COLORS.empty;
  }

  return (
    <AbsoluteFill style={{ opacity: sceneFadeIn * sceneFadeOut }}>
      <SceneHeader
        kicker="CONTROLE DE PRODUÇÃO"
        title="Regra 2: Semáforos (Sem aviso perdido)"
        accentColor={COLORS.empty}
        fontSize={48}
      />

      {/* Twin Christmas Token Scoreboards */}
      <div
        style={{
          position: 'absolute',
          top: 472,
          left: '50%',
          transform: `translateX(-50%) scale(${interpolate(boardEnter, [0, 1], [0.9, 1])})`,
          opacity: boardEnter,
          zIndex: 25,
        }}
      >
        <SemaphoreBoard
          emptyCount={emptyCount}
          fullCount={fullCount}
          emptyPulseAt={emptyPulseAt}
          fullPulseAt={fullPulseAt}
          highlightBoard={highlightBoard}
        />
      </div>

      {/* Visual 2-Step Order Highlight Banner */}
      <div
        style={{
          position: 'absolute',
          top: 722,
          left: 64,
          right: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          opacity: boardEnter,
          zIndex: 25,
        }}
      >
        <div
          style={{
            padding: '12px 22px',
            borderRadius: 18,
            backgroundColor:
              activeStep === 1 ? 'rgba(34, 197, 94, 0.24)' : COLORS.surface,
            border: `3px solid ${activeStep === 1 ? COLORS.empty : COLORS.border}`,
            color: activeStep === 1 ? COLORS.emptyLight : COLORS.textSoft,
            fontFamily: FONT_FAMILY,
            fontSize: 25,
            fontWeight: 900,
            transform: `scale(${activeStep === 1 ? 1.05 : 1})`,
            boxShadow:
              activeStep === 1 ? `0 0 24px ${COLORS.emptyGlow}` : undefined,
          }}
        >
          1º Pega ficha no placar
        </div>

        <span
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 32,
            fontWeight: 900,
            color: COLORS.mutex,
          }}
        >
          ➔
        </span>

        <div
          style={{
            padding: '12px 22px',
            borderRadius: 18,
            backgroundColor:
              activeStep === 2 ? 'rgba(234, 179, 8, 0.24)' : COLORS.surface,
            border: `3px solid ${activeStep === 2 ? COLORS.mutex : COLORS.border}`,
            color: activeStep === 2 ? COLORS.mutexLight : COLORS.textSoft,
            fontFamily: FONT_FAMILY,
            fontSize: 25,
            fontWeight: 900,
            transform: `scale(${activeStep === 2 ? 1.05 : 1})`,
            boxShadow:
              activeStep === 2 ? `0 0 24px ${COLORS.mutexGlow}` : undefined,
          }}
        >
          2º Pega a chave Mutex
        </div>
      </div>

      {/* Floor Line */}
      <div
        style={{
          position: 'absolute',
          top: 1305,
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
          top: 1005,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 5,
        }}
      >
        <WorkbenchBuffer
          slots={slots}
          highlightSlot={
            frame >= P_KEY_HAS && frame < P_PLACE_GIFT + 18
              ? 0
              : frame >= C_KEY_HAS && frame < C_TAKE_GIFT + 10
                ? 0
                : null
          }
          highlightColor={
            gateState === 'producer' ? COLORS.producer : COLORS.consumer
          }
          showCapacity
          label="BANCADA"
        />
      </div>

      {/* Mutex Safety Gate */}
      <div
        style={{
          position: 'absolute',
          top: 994,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 14,
        }}
      >
        <MutexGate
          state={gateState}
          stateChangedAt={stateChangedAt}
          hideHookKey={hideHookKey}
          width={562}
        />
      </div>

      {/* Gift Sack */}
      <div
        style={{
          position: 'absolute',
          top: 1166,
          left: 900,
          zIndex: 6,
        }}
      >
        <GiftSack size={130} />
      </div>

      {/* Producer Elf */}
      <div
        style={{
          position: 'absolute',
          top: 1060,
          left: producerX - 105,
          zIndex: 16,
        }}
      >
        <ElfCharacter
          role="producer"
          facing="right"
          pose={
            (frame >= P_KEY_START && frame < P_KEY_HAS + 18) ||
            (frame >= P_KEY_RETURN_START && frame < P_KEY_RETURNED + 10)
              ? 'run'
              : 'idle'
          }
          runSpeed={0.9}
          expression={frame >= P_PLACE_GIFT ? 'happy' : 'focused'}
          holding={frame < P_PLACE_GIFT ? 'gift' : 'none'}
          giftVariant={1}
          bounceAtFrame={P_TOKEN_DONE}
          label="Fabricante"
        />
      </div>

      {/* Consumer Elf */}
      <div
        style={{
          position: 'absolute',
          top: 1060,
          left: consumerX - 105,
          zIndex: 16,
        }}
      >
        <ElfCharacter
          role="consumer"
          facing="left"
          pose={
            (frame >= C_KEY_START && frame < C_KEY_HAS + 18) ||
            (frame >= C_KEY_RETURN_START && frame < C_KEY_RETURNED + 10)
              ? 'run'
              : 'idle'
          }
          runSpeed={0.9}
          expression={frame >= C_TAKE_GIFT ? 'happy' : 'focused'}
          holding={frame >= C_TAKE_GIFT && frame < C_EMPTY_UP_DONE ? 'gift' : 'none'}
          giftVariant={1}
          bounceAtFrame={C_TOKEN_DONE}
          label="Embrulhador"
        />
      </div>

      {/* Animated Flying Semaphore Token */}
      {flyingToken && (
        <div
          style={{
            position: 'absolute',
            left: flyingToken.x - 28,
            top: flyingToken.y - 28,
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: flyingToken.color,
            border: `4px solid ${flyingToken.light}`,
            boxShadow: `0 0 26px ${flyingToken.color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 35,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 28,
              fontWeight: 900,
              color: COLORS.slateDark,
            }}
          >
            ★
          </span>
        </div>
      )}

      {/* Animated Flying Golden Key */}
      {flyingKeyPos && (
        <div
          style={{
            position: 'absolute',
            left: flyingKeyPos.x - 32,
            top: flyingKeyPos.y - 32,
            zIndex: 34,
          }}
        >
          <GoldenKey size={64} glow />
        </div>
      )}

      {/* Bottom Status Pill (Safe Area) */}
      <div
        style={{
          position: 'absolute',
          top: 1412,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 30,
        }}
      >
        <BadgePill
          bg="rgba(15, 23, 42, 0.92)"
          borderColor={statusColor}
          color={COLORS.text}
          fontSize={26}
          style={{ padding: '14px 28px' }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: statusColor,
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <span>{statusText}</span>
        </BadgePill>
      </div>
    </AbsoluteFill>
  );
};
