import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONT_FAMILY, SAFE_AREA } from '../theme';

export interface SubtitleCue {
  from: number;
  to: number;
  text: string;
  accent?: string;
}

export const SUBTITLE_TRACK: SubtitleCue[] = [
  // Cena 1 — Caos na Oficina (0..300)
  {
    from: 0,
    to: 138,
    text: 'Quando dois duendes dividem a mesma bancada sem regras...',
    accent: COLORS.producer,
  },
  {
    from: 138,
    to: 300,
    text: 'Os dois tentam mexer no mesmo espaço ao mesmo tempo: Condição de Corrida!',
    accent: COLORS.danger,
  },

  // Cena 2 — O "Aviso Perdido" (300..1140)
  {
    from: 300,
    to: 475,
    text: 'Com a bancada vazia (0/4), o Embrulhador decide tirar um cochilo.',
    accent: COLORS.consumer,
  },
  {
    from: 475,
    to: 715,
    text: '1 ms antes de ele fechar os olhos, o sino toca... mas o aviso se perde no ar!',
    accent: COLORS.mutex,
  },
  {
    from: 715,
    to: 895,
    text: 'O Embrulhador dormiu! O Fabricante corre suando e lota os 4 espaços...',
    accent: COLORS.producer,
  },
  {
    from: 895,
    to: 975,
    text: 'O 5º presente não cabe! Sem vaga, o Fabricante também cai no sono.',
    accent: COLORS.danger,
  },
  {
    from: 975,
    to: 1140,
    text: 'Os dois dormindo para sempre: Deadlock — Natal travado!',
    accent: COLORS.danger,
  },

  // Cena 3 — A Chave Única / Mutex (1140..1680)
  {
    from: 1140,
    to: 1240,
    text: 'Regra 1: uma Chave Única (Mutex) protege a bancada inteira.',
    accent: COLORS.mutex,
  },
  {
    from: 1240,
    to: 1418,
    text: 'O Fabricante pega a chave, coloca o presente com calma e devolve a chave.',
    accent: COLORS.producer,
  },
  {
    from: 1418,
    to: 1680,
    text: 'Só depois o Embrulhador pega a chave e retira o presente. Zero colisões!',
    accent: COLORS.consumer,
  },

  // Cena 4 — Semáforos (1680..2340)
  {
    from: 1680,
    to: 1775,
    text: 'Regra 2: Semáforos contam as vagas e os presentes prontos no placar.',
    accent: COLORS.empty,
  },
  {
    from: 1775,
    to: 1995,
    text: '1º pega ficha verde de vaga; 2º pega a chave Mutex e coloca o presente.',
    accent: COLORS.empty,
  },
  {
    from: 1995,
    to: 2092,
    text: 'Ao sair, vira 1 ficha âmbar de presente pronto — nenhum aviso se perde!',
    accent: COLORS.full,
  },
  {
    from: 2092,
    to: 2340,
    text: 'O Embrulhador consome a ficha âmbar, pega o presente e devolve a vaga verde.',
    accent: COLORS.consumer,
  },

  // Cena 5 — 3 Clássicos de SO (2340..2820)
  {
    from: 2340,
    to: 2500,
    text: '1. Leitores e Escritores: leem juntos, mas para editar a Lista a porta tranca.',
    accent: COLORS.producer,
  },
  {
    from: 2500,
    to: 2660,
    text: '2. Jantar dos Filósofos: 1 garfo cada trava tudo; não-vizinhos comem felizes.',
    accent: COLORS.full,
  },
  {
    from: 2660,
    to: 2820,
    text: '3. Barbeiro Sonolento: acorda só com cliente e o Mutex protege a fila.',
    accent: COLORS.empty,
  },

  // Cena 6 — CTA Final (2820..3000)
  {
    from: 2820,
    to: 3000,
    text: 'Qual desses clássicos você quer ver na Parte 2? Comenta 1, 2 ou 3!',
    accent: COLORS.mutex,
  },
];

export const SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();

  const activeCue =
    SUBTITLE_TRACK.find((c) => frame >= c.from && frame < c.to) ??
    SUBTITLE_TRACK[SUBTITLE_TRACK.length - 1];

  const fadeIn = interpolate(
    frame,
    [activeCue.from, activeCue.from + 8],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const fadeOut = interpolate(
    frame,
    [activeCue.to - 6, activeCue.to],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = frame >= 2990 ? 1 : Math.min(fadeIn, fadeOut);
  const accent = activeCue.accent ?? COLORS.mutex;

  return (
    <div
      style={{
        position: 'absolute',
        top: 1365,
        left: SAFE_AREA.left,
        right: SAFE_AREA.right,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          width: '100%',
          minHeight: 112,
          padding: '18px 26px',
          borderRadius: 24,
          backgroundColor: 'rgba(11, 17, 32, 0.93)',
          border: `3px solid ${accent}`,
          boxShadow: `0 14px 36px rgba(0, 0, 0, 0.55), 0 0 20px ${accent}2E`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          opacity,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 30,
            fontWeight: 800,
            lineHeight: 1.25,
            color: COLORS.text,
            letterSpacing: '-0.01em',
          }}
        >
          {activeCue.text}
        </div>
      </div>
    </div>
  );
};
