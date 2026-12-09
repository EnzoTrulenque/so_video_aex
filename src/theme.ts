import { loadFont } from '@remotion/google-fonts/Outfit';

const { fontFamily } = loadFont('normal', {
  weights: ['500', '700', '800', '900'],
  subsets: ['latin'],
});

export const FONT_FAMILY = `${fontFamily}, "Inter", system-ui, -apple-system, sans-serif`;

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 60,
  durationInFrames: 3000,
} as const;

export const SAFE_AREA = {
  top: 210,
  bottom: 410,
  left: 44,
  right: 145,
  horizontal: 56,
  height: 1920 - 210 - 410, // 1300
  width: 1080 - 44 - 145, // 891
} as const;

/** Slight upward & leftward shift so TikTok/Reels right-side & bottom UI never covers content */
export const STAGE_SHIFT = {
  x: -44,
  y: -110,
} as const;

export const COLORS = {
  bg: '#0F172A',
  bgDeep: '#0B1120',
  grid: '#1E293B',
  surface: '#162033',
  surfaceElevated: '#1E293B',
  border: '#334155',

  // Characters
  producer: '#38BDF8',
  producerDark: '#0284C7',
  producerLight: '#BAE6FD',
  producerGlow: 'rgba(56, 189, 248, 0.35)',

  consumer: '#F97316',
  consumerDark: '#C2410C',
  consumerLight: '#FED7AA',
  consumerGlow: 'rgba(249, 115, 22, 0.35)',

  // OS Semantics
  mutex: '#EAB308',
  mutexLight: '#FEF08A',
  mutexDark: '#A16207',
  mutexGlow: 'rgba(234, 179, 8, 0.38)',

  empty: '#22C55E',
  emptyLight: '#86EFAC',
  emptyDark: '#15803D',
  emptyGlow: 'rgba(34, 197, 94, 0.32)',

  full: '#F59E0B',
  fullLight: '#FDE68A',
  fullDark: '#B45309',
  fullGlow: 'rgba(245, 158, 11, 0.35)',

  danger: '#EF4444',
  dangerLight: '#FCA5A5',
  dangerDark: '#991B1B',
  dangerGlow: 'rgba(239, 68, 68, 0.35)',

  // Workbench Wood
  woodTop: '#C26D2D',
  woodHighlight: '#E09145',
  woodMid: '#9A4E1B',
  woodDark: '#69320E',

  // Neutral
  text: '#F8FAFC',
  textSoft: '#CBD5E1',
  textMuted: '#94A3B8',
  skin: '#FED7AA',
  skinShadow: '#FDBA74',
  white: '#FFFFFF',
  slateDark: '#0F172A',
} as const;

export const SCENES = {
  scene1: { from: 0, duration: 300 }, // 0s - 5s
  scene2: { from: 300, duration: 840 }, // 5s - 19s
  scene3: { from: 1140, duration: 540 }, // 19s - 28s
  scene4: { from: 1680, duration: 660 }, // 28s - 39s
  scene5: { from: 2340, duration: 480 }, // 39s - 47s
  scene6: { from: 2820, duration: 180 }, // 47s - 50s
} as const;
