import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { SnowBackground } from './components/SnowBackground';
import { SubtitleBar } from './components/SubtitleBar';
import { Scene1Chaos } from './scenes/Scene1Chaos';
import { Scene2LostWakeup } from './scenes/Scene2LostWakeup';
import { Scene3Mutex } from './scenes/Scene3Mutex';
import { Scene4Semaphores } from './scenes/Scene4Semaphores';
import { Scene5Classics } from './scenes/Scene5Classics';
import { Scene6CTA } from './scenes/Scene6CTA';
import { SCENES } from './theme';

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Pick subtle atmospheric background tint matching each scene
  let accentGlow = 'rgba(56, 189, 248, 0.10)';
  if (frame >= SCENES.scene2.from && frame < SCENES.scene3.from) {
    accentGlow =
      frame >= SCENES.scene2.from + 675
        ? 'rgba(239, 68, 68, 0.12)'
        : 'rgba(245, 158, 11, 0.09)';
  } else if (frame >= SCENES.scene3.from && frame < SCENES.scene4.from) {
    accentGlow = 'rgba(234, 179, 8, 0.10)';
  } else if (frame >= SCENES.scene4.from && frame < SCENES.scene5.from) {
    accentGlow = 'rgba(34, 197, 94, 0.10)';
  } else if (frame >= SCENES.scene5.from && frame < SCENES.scene6.from) {
    accentGlow = 'rgba(234, 179, 8, 0.09)';
  } else if (frame >= SCENES.scene6.from) {
    accentGlow = 'rgba(234, 179, 8, 0.14)';
  }

  // Slow down background snowflakes slightly during Scene 2 slow-motion (global 475..715)
  const slowStart = SCENES.scene2.from + 175;
  const slowEnd = SCENES.scene2.from + 415;
  const effectiveSnowFrame =
    frame < slowStart
      ? frame
      : frame < slowEnd
        ? slowStart + (frame - slowStart) * 0.15
        : frame - (slowEnd - slowStart) * 0.85;

  return (
    <AbsoluteFill>
      {/* Persistent Midnight Blue Grid + Looping Geometric Snowflakes */}
      <SnowBackground
        accentGlow={accentGlow}
        effectiveFrame={effectiveSnowFrame}
      />

      {/* CENA 1 — Caos na Oficina do Noel (Frames 0 a 300 | 0s–5s) */}
      <Sequence
        name="Cena 1 — Caos na Oficina"
        from={SCENES.scene1.from}
        durationInFrames={SCENES.scene1.duration}
      >
        <Scene1Chaos />
      </Sequence>

      {/* CENA 2 — O "Aviso Perdido" (Frames 300 a 1140 | 5s–19s) */}
      <Sequence
        name="Cena 2 — Aviso Perdido & Deadlock"
        from={SCENES.scene2.from}
        durationInFrames={SCENES.scene2.duration}
      >
        <Scene2LostWakeup />
      </Sequence>

      {/* CENA 3 — A Chave Única / Mutex (Frames 1140 a 1680 | 19s–28s) */}
      <Sequence
        name="Cena 3 — Chave Única (Mutex)"
        from={SCENES.scene3.from}
        durationInFrames={SCENES.scene3.duration}
      >
        <Scene3Mutex />
      </Sequence>

      {/* CENA 4 — Controle de Produção / Semáforos (Frames 1680 a 2340 | 28s–39s) */}
      <Sequence
        name="Cena 4 — Semáforos"
        from={SCENES.scene4.from}
        durationInFrames={SCENES.scene4.duration}
      >
        <Scene4Semaphores />
      </Sequence>

      {/* CENA 5 — 3 Clássicos de SO (Frames 2340 a 2820 | 39s–47s) */}
      <Sequence
        name="Cena 5 — 3 Clássicos de SO"
        from={SCENES.scene5.from}
        durationInFrames={SCENES.scene5.duration}
      >
        <Scene5Classics />
      </Sequence>

      {/* CENA 6 — CTA Final (Frames 2820 a 3000 | 47s–50s) */}
      <Sequence
        name="Cena 6 — CTA Final"
        from={SCENES.scene6.from}
        durationInFrames={SCENES.scene6.duration}
      >
        <Scene6CTA />
      </Sequence>

      {/* Legenda fixa na base segura para narração e leitura rápida */}
      <SubtitleBar />
    </AbsoluteFill>
  );
};
