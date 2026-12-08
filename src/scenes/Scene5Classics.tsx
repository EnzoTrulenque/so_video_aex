import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ElfCharacter } from '../components/ElfCharacter';
import { BadgePill, GoldenKey, WarningTriangle } from '../components/Props';
import { SceneHeader } from '../components/SceneHeader';
import { COLORS, FONT_FAMILY } from '../theme';

const CARD_DURATION = 160;

/** Shared seal: [Chave Mutex + Semáforos] */
const OsSealBadge: React.FC = () => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 22px',
      borderRadius: 999,
      backgroundColor: 'rgba(15, 23, 42, 0.92)',
      border: `2.5px solid ${COLORS.mutex}`,
      boxShadow: `0 0 20px ${COLORS.mutexGlow}`,
    }}
  >
    <GoldenKey size={28} glow={false} />
    <span
      style={{
        fontFamily: FONT_FAMILY,
        fontSize: 22,
        fontWeight: 900,
        color: COLORS.mutexLight,
      }}
    >
      Chave Mutex
    </span>
    <span
      style={{
        fontFamily: FONT_FAMILY,
        fontSize: 24,
        fontWeight: 900,
        color: COLORS.textMuted,
      }}
    >
      +
    </span>
    <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}>
      <span
        style={{
          width: 13,
          height: 13,
          borderRadius: '50%',
          backgroundColor: COLORS.empty,
          display: 'inline-block',
        }}
      />
      <span
        style={{
          width: 13,
          height: 13,
          borderRadius: '50%',
          backgroundColor: COLORS.full,
          display: 'inline-block',
        }}
      />
    </span>
    <span
      style={{
        fontFamily: FONT_FAMILY,
        fontSize: 22,
        fontWeight: 900,
        color: COLORS.emptyLight,
      }}
    >
      Semáforos
    </span>
  </div>
);

/** Reusable Vertical Card Shell with fast punchy swipe transition */
const ClassicCardFrame: React.FC<{
  title: string;
  accentColor: string;
  children: React.ReactNode;
}> = ({ title, accentColor, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.8 },
  });
  const exit = interpolate(frame, [CARD_DURATION - 14, CARD_DURATION], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });

  const translateX =
    interpolate(enter, [0, 1], [180, 0]) - interpolate(exit, [0, 1], [0, 180]);
  const opacity =
    interpolate(enter, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }) *
    (1 - exit);

  return (
    <div
      style={{
        position: 'absolute',
        top: 430,
        left: '50%',
        width: 890,
        height: 1090,
        transform: `translateX(calc(-50% + ${translateX.toFixed(1)}px))`,
        opacity,
        borderRadius: 38,
        backgroundColor: COLORS.surface,
        border: `4px solid ${accentColor}`,
        boxShadow: `0 24px 60px rgba(0, 0, 0, 0.55), 0 0 36px ${accentColor}30`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '32px 36px 36px',
        overflow: 'hidden',
      }}
    >
      {/* Top Seal [Chave Mutex + Semáforos] */}
      <OsSealBadge />

      {/* Card Title */}
      <div
        style={{
          marginTop: 22,
          fontFamily: FONT_FAMILY,
          fontSize: 48,
          fontWeight: 900,
          color: COLORS.text,
          letterSpacing: '-0.02em',
          textAlign: 'center',
        }}
      >
        {title}
      </div>

      {/* Card Stage Body */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          width: '100%',
          marginTop: 18,
          borderRadius: 26,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          border: `2px solid ${COLORS.border}`,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 1: 1. Leitores e Escritores (Frames 0..160)
 * ========================================================================== */
const Card1ReadersWriters: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const WRITER_ARRIVE = 68;
  const LOCK_CLOSE = 92;

  // 3 Readers stand together reading, then zip out when Writer arrives!
  const readersExit = interpolate(frame, [WRITER_ARRIVE, LOCK_CLOSE], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const writerEnter = spring({
    frame: Math.max(0, frame - WRITER_ARRIVE),
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const lockPop = spring({
    frame: Math.max(0, frame - LOCK_CLOSE),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  const isLocked = frame >= LOCK_CLOSE;

  return (
    <ClassicCardFrame title="1. Leitores e Escritores" accentColor={COLORS.producer}>
      {/* Santa's Nice List Parchment Scroll */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 340,
          height: 290,
          borderRadius: 24,
          backgroundColor: '#FEF3C7',
          border: `5px solid ${isLocked ? COLORS.mutex : '#D97706'}`,
          boxShadow: isLocked
            ? `0 0 36px ${COLORS.mutexGlow}, 0 14px 30px rgba(0,0,0,0.45)`
            : '0 14px 30px rgba(0,0,0,0.45)',
          padding: '22px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          zIndex: 4,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 25,
            fontWeight: 900,
            color: '#92400E',
            textAlign: 'center',
            letterSpacing: '0.04em',
          }}
        >
          LISTA DO NOEL
        </div>
        {[0, 1, 2, 3].map((row) => {
          const isEditingRow = isLocked && row === 3;
          const lineWidth = isEditingRow
            ? interpolate(frame, [LOCK_CLOSE, 148], [18, 100], {
                extrapolateRight: 'clamp',
              })
            : 82 - (row % 2) * 14;
          return (
            <div
              key={row}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: isEditingRow ? COLORS.consumer : COLORS.empty,
                }}
              />
              <div
                style={{
                  height: 12,
                  width: `${lineWidth}%`,
                  borderRadius: 999,
                  backgroundColor: isEditingRow ? COLORS.consumer : '#B45309',
                  opacity: isEditingRow ? 0.9 : 0.45,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Golden Security Door Lock Overlay when Writer is editing */}
      {isLocked && (
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: '50%',
            transform: `translateX(-50%) scale(${interpolate(lockPop, [0, 1], [0.85, 1])})`,
            width: 440,
            height: 550,
            borderRadius: 30,
            border: `5px solid ${COLORS.mutex}`,
            boxShadow: `inset 0 0 34px ${COLORS.mutexGlow}, 0 0 30px ${COLORS.mutexGlow}`,
            pointerEvents: 'none',
            zIndex: 18,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -22,
              right: 22,
              padding: '6px 18px',
              borderRadius: 999,
              backgroundColor: COLORS.mutex,
              color: COLORS.slateDark,
              fontFamily: FONT_FAMILY,
              fontSize: 20,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <rect x="4" y="10" width="16" height="11" rx="3" fill={COLORS.slateDark} />
              <path
                d="M 8 10 V 7 C 8 4 16 4 16 7 V 10"
                fill="none"
                stroke={COLORS.slateDark}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
            <span>PORTA TRANCADA</span>
          </div>
        </div>
      )}

      {/* 3 Reader Elves wearing glasses reading Santa's List together */}
      {[
        { x: 185, exitX: -140, color: COLORS.producer, dark: COLORS.producerDark },
        { x: 410, exitX: -140, color: '#60A5FA', dark: '#2563EB' },
        { x: 635, exitX: 980, color: '#2DD4BF', dark: '#0D9488' },
      ].map((r, idx) => {
        const curX = interpolate(readersExit, [0, 1], [r.x, r.exitX]);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              top: 390,
              left: curX - 105,
              zIndex: 10,
              opacity: 1 - readersExit * 0.9,
            }}
          >
            <ElfCharacter
              role="custom"
              primaryColor={r.color}
              darkColor={r.dark}
              glasses
              facing={idx === 2 ? 'left' : 'right'}
              pose={readersExit > 0.05 ? 'run' : 'idle'}
              expression="happy"
              scale={0.86}
            />
          </div>
        );
      })}

      {/* 1 Writer Elf arriving with Golden Feather Quill */}
      {frame >= WRITER_ARRIVE && (
        <div
          style={{
            position: 'absolute',
            top: 378,
            left: interpolate(writerEnter, [0, 1], [860, 410]) - 105,
            zIndex: 15,
          }}
        >
          <ElfCharacter
            role="consumer"
            facing="left"
            pose={frame < LOCK_CLOSE ? 'run' : 'idle'}
            expression="focused"
            holding="quill"
            scale={0.98}
            label="Escritor"
          />
        </div>
      )}

      {/* Bottom Status Pill inside Card */}
      <div
        style={{
          position: 'absolute',
          bottom: 34,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 22,
        }}
      >
        <BadgePill
          bg="rgba(15, 23, 42, 0.94)"
          borderColor={isLocked ? COLORS.mutex : COLORS.empty}
          color={isLocked ? COLORS.mutexLight : COLORS.emptyLight}
          fontSize={25}
        >
          <span>
            {isLocked
              ? 'Escritor edita sozinho ➔ Leitores esperam fora'
              : '3 Leitores leem a Lista juntos ao mesmo tempo!'}
          </span>
        </BadgePill>
      </div>
    </ClassicCardFrame>
  );
};

/* ============================================================================
 * CARD 2: 2. Jantar dos Filósofos (Frames 0..160)
 * ========================================================================== */
const Card2Philosophers: React.FC = () => {
  const frame = useCurrentFrame();
  const RESOLVE_FRAME = 78;
  const isDeadlockPhase = frame < RESOLVE_FRAME;

  const cx = 408;
  const cy = 368;
  const tableR = 136;
  const elfOrbitR = 235;
  const forkOrbitR = 166;

  // 5 Elves placed symmetrically around the round Christmas feast table
  const elfColors = [
    { main: COLORS.producer, dark: COLORS.producerDark },
    { main: COLORS.consumer, dark: COLORS.consumerDark },
    { main: COLORS.empty, dark: COLORS.emptyDark },
    { main: '#A855F7', dark: '#7E22CE' },
    { main: '#EC4899', dark: '#BE185D' },
  ];

  // Phase 1: everyone pulls 1 fork -> Deadlock!
  const pullDeadlock = interpolate(frame, [16, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Phase 2: 2 non-adjacent elves (0 and 2) eat happily with both adjacent forks!
  const eatProgress = interpolate(frame, [RESOLVE_FRAME, RESOLVE_FRAME + 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <ClassicCardFrame title="2. Jantar dos Filósofos" accentColor={COLORS.full}>
      <svg
        width={816}
        height={760}
        viewBox="0 0 816 760"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Deadlock Red Pulse Ring or Harmony Green Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={tableR + 46}
          fill="none"
          stroke={isDeadlockPhase ? COLORS.danger : COLORS.empty}
          strokeWidth={isDeadlockPhase && frame > 35 ? 6 : 4}
          strokeDasharray="16 12"
          opacity={
            isDeadlockPhase
              ? interpolate(frame, [32, 48], [0, 0.85], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 0.65
          }
        />

        {/* Round Christmas Feast Table */}
        <circle
          cx={cx}
          cy={cy}
          r={tableR}
          fill={COLORS.woodMid}
          stroke={COLORS.woodHighlight}
          strokeWidth="10"
        />
        <circle cx={cx} cy={cy} r={tableR - 22} fill="#991B1B" />
        {/* Festive Centerpiece Turkey/Pie Platter */}
        <circle cx={cx} cy={cy} r={44} fill="#FEF3C7" stroke={COLORS.mutex} strokeWidth="5" />
        <circle cx={cx} cy={cy} r={26} fill={COLORS.full} />
        <circle cx={cx - 8} cy={cy - 6} r={5} fill="#FEF08A" />
        <circle cx={cx + 10} cy={cy + 4} r={4} fill="#FEF08A" />

        {/* 5 Plates & 5 Forks */}
        {Array.from({ length: 5 }, (_, i) => {
          const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const plateX = cx + Math.cos(angle) * (tableR - 44);
          const plateY = cy + Math.sin(angle) * (tableR - 44);

          // Fork sits between elf i and elf i+1
          const forkBaseAngle = angle + Math.PI / 5;
          let forkAngle = forkBaseAngle;
          let forkDist = forkOrbitR - 46;

          if (isDeadlockPhase) {
            // Every elf pulls the fork to their clockwise side!
            forkAngle = forkBaseAngle - pullDeadlock * 0.24;
            forkDist = forkOrbitR - 46 + pullDeadlock * 32;
          } else {
            // Elf 0 grabs fork 4 (left) & fork 0 (right); Elf 2 grabs fork 1 (left) & fork 2 (right); fork 3 stays on table
            if (i === 0) {
              forkAngle = forkBaseAngle - eatProgress * 0.26;
              forkDist = forkOrbitR - 46 + eatProgress * 36;
            } else if (i === 4) {
              forkAngle = forkBaseAngle + eatProgress * 0.26;
              forkDist = forkOrbitR - 46 + eatProgress * 36;
            } else if (i === 1) {
              forkAngle = forkBaseAngle + eatProgress * 0.26;
              forkDist = forkOrbitR - 46 + eatProgress * 36;
            } else if (i === 2) {
              forkAngle = forkBaseAngle - eatProgress * 0.26;
              forkDist = forkOrbitR - 46 + eatProgress * 36;
            }
          }

          const fx = cx + Math.cos(forkAngle) * forkDist;
          const fy = cy + Math.sin(forkAngle) * forkDist;
          const forkDeg = (forkAngle * 180) / Math.PI + 90;

          const forkHighlight =
            !isDeadlockPhase && (i === 0 || i === 4 || i === 1 || i === 2);

          return (
            <g key={i}>
              {/* Plate */}
              <circle
                cx={plateX}
                cy={plateY}
                r={20}
                fill="#F8FAFC"
                stroke="#CBD5E1"
                strokeWidth="3"
              />
              {/* Fork */}
              <g transform={`translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${forkDeg.toFixed(1)})`}>
                <line
                  x1="0"
                  y1="14"
                  x2="0"
                  y2="-12"
                  stroke={forkHighlight ? COLORS.mutex : '#E2E8F0'}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M -6 -12 V -22 M 0 -12 V -23 M 6 -12 V -22 M -6 -12 H 6"
                  stroke={forkHighlight ? COLORS.mutex : '#E2E8F0'}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            </g>
          );
        })}
      </svg>

      {/* 5 Minimalist Elf Philosophers seated around the table */}
      {elfColors.map((col, i) => {
        const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const ex = cx + Math.cos(angle) * elfOrbitR;
        const ey = cy + Math.sin(angle) * elfOrbitR;
        const isEating = !isDeadlockPhase && (i === 0 || i === 2);

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: ex - 105,
              top: ey - 135,
              zIndex: 10,
            }}
          >
            <ElfCharacter
              role="custom"
              primaryColor={col.main}
              darkColor={col.dark}
              facing={ex < cx ? 'right' : 'left'}
              expression={
                isDeadlockPhase && frame > 35
                  ? 'panic'
                  : isEating
                    ? 'happy'
                    : 'neutral'
              }
              holding={
                isEating
                  ? 'forks-both'
                  : isDeadlockPhase && frame > 30
                    ? 'fork-left'
                    : 'none'
              }
              scale={0.58}
            />
            {isEating && (
              <div
                style={{
                  position: 'absolute',
                  top: 52,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  padding: '3px 12px',
                  borderRadius: 999,
                  backgroundColor: COLORS.empty,
                  color: '#052E16',
                  fontFamily: FONT_FAMILY,
                  fontSize: 17,
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                }}
              >
                Comendo!
              </div>
            )}
          </div>
        );
      })}

      {/* Bottom Status Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 34,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 22,
        }}
      >
        <BadgePill
          bg={
            isDeadlockPhase
              ? 'rgba(127, 29, 29, 0.94)'
              : 'rgba(15, 23, 42, 0.94)'
          }
          borderColor={isDeadlockPhase ? COLORS.danger : COLORS.empty}
          color={COLORS.white}
          fontSize={25}
        >
          {isDeadlockPhase && <WarningTriangle size={30} />}
          <span>
            {isDeadlockPhase
              ? 'Cada um puxa 1 garfo ➔ Todos travam!'
              : '2 não-vizinhos comem felizes sem travar!'}
          </span>
        </BadgePill>
      </div>
    </ClassicCardFrame>
  );
};

/* ============================================================================
 * CARD 3: 3. Barbeiro Sonolento (Frames 0..160)
 * ========================================================================== */
const Card3SleepingBarber: React.FC = () => {
  const frame = useCurrentFrame();

  const CUSTOMER_ENTER = 22;
  const QUEUE_CHECK = 68;
  const BARBER_WAKE = 98;

  const barberAwake = frame >= BARBER_WAKE;

  // Customer walks from right into the golden Mutex-protected waiting chairs!
  const customer1X =
    frame < QUEUE_CHECK
      ? interpolate(frame, [CUSTOMER_ENTER, QUEUE_CHECK], [760, 470], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [QUEUE_CHECK, BARBER_WAKE + 12], [470, 295], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });

  // Second customer arrives and sits calmly in Chair #1 of the Mutex waiting queue
  const customer2Enter = interpolate(frame, [90, 128], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Golden Mutex glow specifically around the 3 waiting chairs!
  const mutexPulse = 0.65 + 0.35 * Math.sin(frame * 0.22);

  return (
    <ClassicCardFrame title="3. Barbeiro Sonolento" accentColor={COLORS.empty}>
      {/* Barber Pole Icon (Top Left) */}
      <svg
        width="54"
        height="140"
        viewBox="0 0 54 140"
        style={{ position: 'absolute', top: 55, left: 48 }}
      >
        <rect x="11" y="18" width="32" height="104" rx="16" fill="#F8FAFC" />
        <clipPath id="pole-clip">
          <rect x="11" y="18" width="32" height="104" rx="16" />
        </clipPath>
        <g clipPath="url(#pole-clip)">
          {[-20, 12, 44, 76, 108].map((y, idx) => (
            <rect
              key={idx}
              x="-8"
              y={y + ((frame * 0.8) % 32)}
              width="70"
              height="14"
              fill={idx % 2 === 0 ? '#EF4444' : '#38BDF8'}
              transform={`rotate(-26 27 ${y + 7})`}
            />
          ))}
        </g>
        <rect x="6" y="10" width="42" height="14" rx="7" fill={COLORS.mutex} />
        <rect x="6" y="116" width="42" height="14" rx="7" fill={COLORS.mutex} />
      </svg>

      {/* Barber Chair (Left) */}
      <div
        style={{
          position: 'absolute',
          top: 318,
          left: 112,
          width: 150,
          height: 185,
          zIndex: 4,
        }}
      >
        <svg width="150" height="185" viewBox="0 0 150 185">
          {/* Chair Pedestal */}
          <rect x="44" y="165" width="62" height="14" rx="7" fill="#475569" />
          <rect x="67" y="128" width="16" height="40" fill="#64748B" />
          {/* Chair Backrest & Seat */}
          <rect x="26" y="16" width="98" height="84" rx="22" fill="#B91C1C" />
          <rect x="18" y="96" width="114" height="34" rx="12" fill="#DC2626" />
          <rect x="14" y="84" width="16" height="36" rx="8" fill="#334155" />
          <rect x="120" y="84" width="16" height="36" rx="8" fill="#334155" />
        </svg>
      </div>

      {/* Sleeping / Waking Elf Barber */}
      <div
        style={{
          position: 'absolute',
          top: 235,
          left: 84,
          zIndex: 8,
        }}
      >
        <ElfCharacter
          role="custom"
          primaryColor="#EF4444"
          darkColor="#991B1B"
          facing="right"
          pose={barberAwake ? 'idle' : 'sit'}
          expression={barberAwake ? 'happy' : 'sleeping'}
          showZzz={!barberAwake}
          bounceAtFrame={BARBER_WAKE}
          scale={0.86}
          label="Barbeiro"
        />
      </div>

      {/* 3 WAITING CHAIRS WITH GOLDEN MUTEX GLOW SPECIFICALLY PROTECTING THE QUEUE */}
      <div
        style={{
          position: 'absolute',
          top: 205,
          right: 38,
          width: 410,
          height: 335,
          borderRadius: 28,
          backgroundColor: 'rgba(234, 179, 8, 0.08)',
          border: `4.5px solid ${COLORS.mutex}`,
          boxShadow: `0 0 ${24 + mutexPulse * 22}px ${COLORS.mutexGlow}, inset 0 0 28px rgba(234, 179, 8, 0.16)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '26px 20px 20px',
          zIndex: 6,
        }}
      >
        {/* Golden Mutex Queue Label Pill */}
        <div
          style={{
            position: 'absolute',
            top: -26,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 20px',
            borderRadius: 999,
            backgroundColor: COLORS.slateDark,
            border: `3px solid ${COLORS.mutex}`,
            color: COLORS.mutexLight,
            fontFamily: FONT_FAMILY,
            fontSize: 20,
            fontWeight: 900,
            boxShadow: `0 6px 20px ${COLORS.mutexGlow}`,
            whiteSpace: 'nowrap',
          }}
        >
          <GoldenKey size={26} glow={false} />
          <span>MUTEX NA FILA (3 CADEIRAS)</span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: FONT_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.mutexLight,
            textAlign: 'center',
          }}
        >
          Acesso exclusivo às cadeiras de espera
        </div>

        {/* 3 Minimalist Waiting Chairs */}
        <div
          style={{
            marginTop: 48,
            display: 'flex',
            gap: 24,
            alignItems: 'flex-end',
          }}
        >
          {[0, 1, 2].map((chairIdx) => (
            <div
              key={chairIdx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <svg width="96" height="116" viewBox="0 0 96 116">
                {/* Chair Back */}
                <rect x="16" y="10" width="64" height="52" rx="14" fill="#334155" stroke={COLORS.mutex} strokeWidth="3" />
                {/* Chair Seat */}
                <rect x="10" y="60" width="76" height="18" rx="8" fill="#475569" stroke={COLORS.mutex} strokeWidth="2.5" />
                {/* Chair Legs */}
                <rect x="18" y="78" width="10" height="32" rx="4" fill="#1E293B" />
                <rect x="68" y="78" width="10" height="32" rx="4" fill="#1E293B" />
              </svg>
              <span
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 18,
                  fontWeight: 800,
                  color: COLORS.mutexLight,
                }}
              >
                Vaga {chairIdx + 1}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Customer 1 waking the Barber after checking protected queue */}
      {frame >= CUSTOMER_ENTER && (
        <div
          style={{
            position: 'absolute',
            top: 320,
            left: customer1X - 105,
            zIndex: 14,
          }}
        >
          <ElfCharacter
            role="producer"
            facing="left"
            pose={frame < BARBER_WAKE + 10 ? 'run' : 'idle'}
            expression="happy"
            scale={0.74}
          />
        </div>
      )}

      {/* Customer 2 sitting calmly in Protected Waiting Chair #2 */}
      {frame >= 90 && (
        <div
          style={{
            position: 'absolute',
            top: 218,
            left: interpolate(customer2Enter, [0, 1], [760, 560]) - 105,
            opacity: customer2Enter,
            zIndex: 14,
          }}
        >
          <ElfCharacter
            role="consumer"
            facing="left"
            pose={customer2Enter > 0.9 ? 'sit' : 'run'}
            expression="happy"
            scale={0.66}
          />
        </div>
      )}

      {/* Bottom Status Pill */}
      <div
        style={{
          position: 'absolute',
          bottom: 34,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 22,
        }}
      >
        <BadgePill
          bg="rgba(15, 23, 42, 0.94)"
          borderColor={COLORS.mutex}
          color={COLORS.mutexLight}
          fontSize={24}
        >
          <span>Barbeiro acorda só com cliente • Mutex protege a fila!</span>
        </BadgePill>
      </div>
    </ClassicCardFrame>
  );
};

export const Scene5Classics: React.FC = () => {
  return (
    <AbsoluteFill>
      <SceneHeader
        kicker="MESMA RECEITA EM 3 CLÁSSICOS"
        title="Onde mais isso aparece em SO?"
        accentColor={COLORS.mutex}
        fontSize={48}
      />

      <Sequence from={0} durationInFrames={CARD_DURATION}>
        <Card1ReadersWriters />
      </Sequence>

      <Sequence from={CARD_DURATION} durationInFrames={CARD_DURATION}>
        <Card2Philosophers />
      </Sequence>

      <Sequence from={CARD_DURATION * 2} durationInFrames={CARD_DURATION}>
        <Card3SleepingBarber />
      </Sequence>
    </AbsoluteFill>
  );
};
