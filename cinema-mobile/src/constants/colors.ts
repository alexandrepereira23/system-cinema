// src/constants/colors.ts
// Paleta fiel ao cinema-fornt (frontend React)

export const Colors = {
  // Fundos
  bg: '#0c0c12',
  card: '#13131a',
  modal: '#16161f',
  inputBg: 'rgba(255,255,255,0.05)',
  inputBorder: 'rgba(255,255,255,0.1)',
  border: 'rgba(255,255,255,0.07)',
  borderLight: 'rgba(255,255,255,0.1)',

  // Marca — indigo → violeta
  primary: '#6366f1',
  primaryLight: '#818cf8',
  violet: '#8b5cf6',
  violetLight: '#a78bfa',

  // Gold / amber (Meia-entrada, preços)
  gold: '#f59e0b',
  goldLight: '#fbbf24',

  // Texto
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#475569',
  textBody: '#e2e8f0',

  // Status
  success: '#34d399',
  successDark: '#10b981',
  error: '#ef4444',
  errorLight: '#f87171',
  errorDark: '#dc2626',

  // Gradientes (usados com expo-linear-gradient)
  gradientPrimary: ['#6366f1', '#8b5cf6'] as [string, string],
  gradientGold: ['#f59e0b', '#ef4444'] as [string, string],
  gradientSuccess: ['#059669', '#10b981'] as [string, string],
  gradientDanger: ['#ef4444', '#dc2626'] as [string, string],

  // Gradientes de pôster (ciclam pelo índice do filme)
  posterGradients: [
    ['#1e1b4b', '#312e81'],
    ['#0c1445', '#1e3a8a'],
    ['#14192c', '#1e1b4b'],
    ['#1a0533', '#4c1d95'],
    ['#0d1b2a', '#1e3a5f'],
    ['#1a1a2e', '#16213e'],
  ] as [string, string][],

  // Classificação etária
  ratingL: '#10b981',
  rating10: '#f59e0b',
  rating12: '#f59e0b',
  rating14: '#ef4444',
  rating16: '#ef4444',
  rating18: '#6b21a8',
  ratingDefault: '#6366f1',

  white: '#ffffff',
  transparent: 'transparent',
} as const;

export function getRatingColor(rating: string): string {
  switch (rating) {
    case 'L':
      return Colors.ratingL;
    case '10':
      return Colors.rating10;
    case '12':
      return Colors.rating12;
    case '14':
      return Colors.rating14;
    case '16':
      return Colors.rating16;
    case '18':
      return Colors.rating18;
    default:
      return Colors.ratingDefault;
  }
}

export function getPosterGradient(index: number): [string, string] {
  return Colors.posterGradients[index % Colors.posterGradients.length];
}
