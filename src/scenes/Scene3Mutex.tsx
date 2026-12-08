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
import { BadgePill, GiftBox, GiftSack, GoldenKey } from '../components/Props';
import { SceneHeader } from '../components/SceneHeader';
import { BufferSlotItem, WorkbenchBuffer } from '../components/WorkbenchBuffer';
import { COLORS, FONT_FAMILY } from '../theme';

// Local timeline (0..540)
const P_TAKE_KEY_START = 55;
const P_HAS_KEY = 92;
const P_PLACE_GIFT = 168;
const P_RETURN_KEY_START = 205;
const P_KEY_RETURNED = 240;

const C_TAKE_KEY_START = 278;
const C_HAS_KEY = 315;
const C_TAKE_GIFT = 395;
const C_RETURN_KEY_START = 440;
const C_KEY_RETURNED = 475;

export const Scene3Mutex: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sceneFadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const sceneFadeOut = interpolate(frame, [526, 540], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const gateEnter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 140 },
  });

  // Mutex Gate State
  let gateState: MutexGateState = 'idle';
  let stateChangedAt = 0;

  if (frame >= P_HAS_KEY && frame < P_KEY_RETURNED) {
    gateState = 'producer';
    stateChangedAt = P_HAS_KEY;
  } else if (frame >= P_KEY_RETURNED && frame < C_HAS_KEY) {
    gateState = 'idle';
    stateChangedAt = P_KEY_RETURNED;
  } else if (frame >= C_HAS_KEY && frame < C_KEY_RETURNED) {
    gateState = 'consumer';
    stateChangedAt = C_HAS_KEY;
  } else if (frame >= C_KEY_RETURNED) {
    gateState = 'idle';
    stateChangedAt = C_KEY_RETURNED;
  }

  // Producer Position & State
  let producerX = 165;
  if (frame >= P_TAKE_KEY_START && frame < P_PLACE_GIFT) {
    producerX = interpolate(frame, [P_TAKE_KEY_START, P_HAS_KEY + 25], [165, 275], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  } else if (frame >= P_PLACE_GIFT && frame < P_KEY_RETURNED + 15) {
    producerX = interpolate(frame, [P_RETURN_KEY_START, P_KEY_RETURNED + 15], [275, 165], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  }

  const producerHolding: 'none' | 'gift' | 'key' =
    frame < P_PLACE_GIFT
      ? 'gift'
      : frame < P_RETURN_KEY_START
        ? 'key'
        : 'none';

  // Consumer Position & State
  let consumerX = 835;
  if (frame >= 120 && frame < 235) {
    // Steps slightly toward workbench, sees it's locked, waits calmly!
    consumerX = interpolate(frame, [120, 155, 200, 235], [835, 790, 790, 835], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= C_TAKE_KEY_START && frame < C_RETURN_KEY_START) {
    consumerX = interpolate(frame, [C_TAKE_KEY_START, C_HAS_KEY + 25], [835, 740], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  } else if (frame >= C_RETURN_KEY_START) {
    consumerX = interpolate(frame, [C_RETURN_KEY_START, C_KEY_RETURNED + 15], [740, 835], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
  }

  const consumerHolding: 'none' | 'gift' | 'key' =
    frame >= C_TAKE_GIFT && frame < C_KEY_RETURNED + 10
      ? 'gift'
      : frame >= C_HAS_KEY && frame < C_TAKE_GIFT
        ? 'key'
        : 'none';

  // Flying Golden Key animation between Hook (465, 895) and Elves!
  let flyingKeyPos: { x: number; y: number; scale: number } | null = null;
  const hookX = 468;
  const hookY = 918;

  if (frame >= P_TAKE_KEY_START && frame < P_HAS_KEY) {
    const t = interpolate(frame, [P_TAKE_KEY_START, P_HAS_KEY], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [hookX, 275]),
      y: interpolate(t, [0, 1], [hookY, 1020]) - Math.sin(t * Math.PI) * 70,
      scale: 1 + Math.sin(t * Math.PI) * 0.35,
    };
  } else if (frame >= P_HAS_KEY && frame < P_PLACE_GIFT) {
    // Floating golden key aura right beside Producer while placing gift
    flyingKeyPos = { x: 292, y: 970 + Math.sin(frame * 0.12) * 5, scale: 0.92 };
  } else if (frame >= P_RETURN_KEY_START && frame < P_KEY_RETURNED) {
    const t = interpolate(frame, [P_RETURN_KEY_START, P_KEY_RETURNED], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [275, hookX]),
      y: interpolate(t, [0, 1], [1020, hookY]) - Math.sin(t * Math.PI) * 70,
      scale: 1 + Math.sin(t * Math.PI) * 0.35,
    };
  } else if (frame >= C_TAKE_KEY_START && frame < C_HAS_KEY) {
    const t = interpolate(frame, [C_TAKE_KEY_START, C_HAS_KEY], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [hookX, 755]),
      y: interpolate(t, [0, 1], [hookY, 1020]) - Math.sin(t * Math.PI) * 70,
      scale: 1 + Math.sin(t * Math.PI) * 0.35,
    };
  } else if (frame >= C_TAKE_GIFT && frame < C_RETURN_KEY_START) {
    // Floating key aura right beside Consumer while carrying gift
    flyingKeyPos = { x: 745, y: 965 + Math.sin(frame * 0.12) * 5, scale: 0.92 };
  } else if (frame >= C_RETURN_KEY_START && frame < C_KEY_RETURNED) {
    const t = interpolate(frame, [C_RETURN_KEY_START, C_KEY_RETURNED], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    flyingKeyPos = {
      x: interpolate(t, [0, 1], [755, hookX]),
      y: interpolate(t, [0, 1], [1020, hookY]) - Math.sin(t * Math.PI) * 70,
      scale: 1 + Math.sin(t * Math.PI) * 0.35,
    };
  }

  const hideHookKey =
    (frame >= P_TAKE_KEY_START && frame < P_KEY_RETURNED) ||
    (frame >= C_TAKE_KEY_START && frame < C_KEY_RETURNED);

  // Workbench slot state
  const hasGift = frame >= P_PLACE_GIFT && frame < C_TAKE_GIFT;
  const slots: (BufferSlotItem | null)[] = [
    hasGift ? { variant: 2, addedAtFrame: P_PLACE_GIFT } : null,
    null,
    null,
    null,
  ];

  // Gift sliding neatly into sack at end
  const giftIntoSackT = interpolate(
    frame,
    [C_KEY_RETURNED + 5, C_KEY_RETURNED + 32],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Current explanatory step text (zero code!)
  let stepText = '1 Chave Dourada protege a bancada inteira';
  let stepColor: string = COLORS.mutex;
  if (frame >= P_TAKE_KEY_START && frame < P_PLACE_GIFT) {
    stepText = 'Fabricante pega a chave ➔ Portinhola abre em azul';
    stepColor = COLORS.producer;
  } else if (frame >= P_PLACE_GIFT && frame < P_KEY_RETURNED) {
    stepText = 'Coloca o presente com calma e devolve a chave';
    stepColor = COLORS.producer;
  } else if (frame >= P_KEY_RETURNED && frame < C_TAKE_KEY_START) {
    stepText = 'Chave devolvida! Agora a bancada está livre';
    stepColor = COLORS.mutex;
  } else if (frame >= C_TAKE_KEY_START && frame < C_KEY_RETURNED) {
    stepText = 'Só agora o Embrulhador pega a chave e retira!';
    stepColor = COLORS.consumer;
  } else if (frame >= C_KEY_RETURNED) {
    stepText = 'Zero colisões! Um duende na bancada por vez';
    stepColor = COLORS.empty;
  }

  return (
    <AbsoluteFill style={{ opacity: sceneFadeIn * sceneFadeOut }}>
      <SceneHeader
        kicker="EXCLUSÃO MÚTUA"
        title="Regra 1: Chave Única (Mutex)"
        accentColor={COLORS.mutex}
        fontSize={52}
      />

      {/* Top Visual Rule Indicator Pill */}
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
          opacity: gateEnter,
          zIndex: 25,
        }}
      >
        <BadgePill
          bg="rgba(30, 41, 59, 0.88)"
          borderColor={COLORS.mutex}
          color={COLORS.mutexLight}
          fontSize={25}
        >
          <GoldenKey size={32} glow={false} />
          <span>Sem chave = Espera fora da bancada</span>
        </BadgePill>
      </div>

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
          highlightSlot={
            frame >= P_HAS_KEY && frame < P_PLACE_GIFT + 20
              ? 0
              : frame >= C_HAS_KEY && frame < C_TAKE_GIFT + 10
                ? 0
                : null
          }
          highlightColor={
            gateState === 'producer' ? COLORS.producer : COLORS.consumer
          }
          showCapacity
          label="BANCADA PROTEGIDA"
        />
      </div>

      {/* Mutex Safety Gate mounted cleanly over the Workbench Slots */}
      <div
        style={{
          position: 'absolute',
          top: 954,
          left: '50%',
          transform: `translateX(-50%) scale(${interpolate(gateEnter, [0, 1], [0.92, 1])})`,
          opacity: gateEnter,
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

      {/* Gift Sack on the right */}
      <div
        style={{
          position: 'absolute',
          top: 1126,
          left: 900,
          zIndex: 6,
        }}
      >
        <GiftSack size={132} />
      </div>

      {/* Gift hopping cleanly into the sack after Consumer returns key */}
      {giftIntoSackT > 0 && giftIntoSackT < 1 && (
        <div
          style={{
            position: 'absolute',
            left: interpolate(giftIntoSackT, [0, 1], [820, 935]),
            top:
              interpolate(giftIntoSackT, [0, 1], [1085, 1140]) -
              Math.sin(giftIntoSackT * Math.PI) * 70,
            transform: `scale(${interpolate(giftIntoSackT, [0, 1], [0.85, 0.35])})`,
            zIndex: 16,
          }}
        >
          <GiftBox variant={2} size={66} />
        </div>
      )}

      {/* Producer Elf (Blue, Left) */}
      <div
        style={{
          position: 'absolute',
          top: 1020,
          left: producerX - 105,
          zIndex: 16,
        }}
      >
        <ElfCharacter
          role="producer"
          facing="right"
          pose={
            (frame >= P_TAKE_KEY_START && frame < P_HAS_KEY + 25) ||
            (frame >= P_RETURN_KEY_START && frame < P_KEY_RETURNED + 15)
              ? 'run'
              : 'idle'
          }
          runSpeed={0.85}
          expression={frame >= P_PLACE_GIFT ? 'happy' : 'focused'}
          holding={producerHolding}
          giftVariant={2}
          bounceAtFrame={P_HAS_KEY}
          label="Fabricante"
        />
      </div>

      {/* Consumer Elf (Orange, Right) */}
      <div
        style={{
          position: 'absolute',
          top: 1020,
          left: consumerX - 105,
          zIndex: 16,
        }}
      >
        <ElfCharacter
          role="consumer"
          facing="left"
          pose={
            (frame >= C_TAKE_KEY_START && frame < C_HAS_KEY + 25) ||
            (frame >= C_RETURN_KEY_START && frame < C_KEY_RETURNED + 15)
              ? 'run'
              : 'idle'
          }
          runSpeed={0.85}
          expression={frame >= C_TAKE_GIFT ? 'happy' : 'focused'}
          holding={consumerHolding}
          giftVariant={2}
          bounceAtFrame={C_HAS_KEY}
          label="Embrulhador"
        />
      </div>

      {/* Consumer Polite Wait Bubble while Producer holds Mutex */}
      {frame >= 115 && frame < P_KEY_RETURNED && (
        <div
          style={{
            position: 'absolute',
            top: 892,
            left: 808,
            padding: '8px 18px',
            borderRadius: 18,
            backgroundColor: COLORS.surface,
            border: `2.5px solid ${COLORS.consumer}`,
            color: COLORS.consumerLight,
            fontFamily: FONT_FAMILY,
            fontSize: 21,
            fontWeight: 800,
            opacity: interpolate(
              frame,
              [115, 130, P_KEY_RETURNED - 14, P_KEY_RETURNED],
              [0, 1, 1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
            zIndex: 25,
          }}
        >
          ⏳ Aguardando...
        </div>
      )}

      {/* Animated Golden Key flying between Hook & Elves */}
      {flyingKeyPos && (
        <div
          style={{
            position: 'absolute',
            left: flyingKeyPos.x - 36,
            top: flyingKeyPos.y - 36,
            transform: `scale(${flyingKeyPos.scale})`,
            zIndex: 30,
          }}
        >
          <GoldenKey size={72} glow />
        </div>
      )}

      {/* Bottom Step Explanation Pill (Safe Area) */}
      <div
        style={{
          position: 'absolute',
          top: 1370,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 30,
        }}
      >
        <BadgePill
          bg="rgba(15, 23, 42, 0.92)"
          borderColor={stepColor}
          color={COLORS.text}
          fontSize={27}
          style={{ padding: '14px 30px' }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: stepColor,
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <span>{stepText}</span>
        </BadgePill>
      </div>
    </AbsoluteFill>
  );
};
