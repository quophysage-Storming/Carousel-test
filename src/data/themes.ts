export type ThemeMode = 'system' | 'light' | 'dark';

export interface ColorSpec {
  key: string;
  label: string;
  lightPrimary: string;
  lightContainer: string;
  lightOnContainer: string;
  darkPrimary: string;
  darkContainer: string;
  darkOnContainer: string;
}

export interface ThemePalette {
  key: string;
  isDark: boolean;
  isAmoled: boolean;
  primary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  background: string;
  surface: string;
  surfaceContainer: string;
  surfaceElevated: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
}

export const COLOR_SPECS: ColorSpec[] = [
  { key: 'purple', label: 'Purple', lightPrimary: '#6750A4', lightContainer: '#EADDFF', lightOnContainer: '#21005D', darkPrimary: '#D0BCFF', darkContainer: '#4F378B', darkOnContainer: '#EADDFF' },
  { key: 'red', label: 'Red', lightPrimary: '#BA1A1A', lightContainer: '#FFDAD6', lightOnContainer: '#410002', darkPrimary: '#FFB4AB', darkContainer: '#93000A', darkOnContainer: '#FFDAD6' },
  { key: 'yellow', label: 'Yellow', lightPrimary: '#9A6B00', lightContainer: '#FFE082', lightOnContainer: '#2D1F00', darkPrimary: '#FFCA28', darkContainer: '#6D4C00', darkOnContainer: '#FFE082' },
  { key: 'green', label: 'Green', lightPrimary: '#2E6C36', lightContainer: '#B7F397', lightOnContainer: '#002204', darkPrimary: '#9CD67D', darkContainer: '#13531F', darkOnContainer: '#B7F397' },
  { key: 'blue', label: 'Blue', lightPrimary: '#2B4C7E', lightContainer: '#DCE6FF', lightOnContainer: '#0B1F44', darkPrimary: '#A8C7FA', darkContainer: '#1E3A66', darkOnContainer: '#DCE6FF' },
  { key: 'pink', label: 'Pink', lightPrimary: '#9B3A69', lightContainer: '#FFD8E8', lightOnContainer: '#3E0021', darkPrimary: '#FFB0D0', darkContainer: '#7B204F', darkOnContainer: '#FFD8E8' },
  { key: 'brown', label: 'Brown', lightPrimary: '#795548', lightContainer: '#EFE0D8', lightOnContainer: '#2C160C', darkPrimary: '#D7CCC8', darkContainer: '#5D4037', darkOnContainer: '#EFE0D8' },
  { key: 'teal', label: 'Teal', lightPrimary: '#006A6A', lightContainer: '#9CF1F0', lightOnContainer: '#002020', darkPrimary: '#4FD8D8', darkContainer: '#004F4F', darkOnContainer: '#9CF1F0' },
  { key: 'indigo', label: 'Indigo', lightPrimary: '#3F51B5', lightContainer: '#E0E4FF', lightOnContainer: '#0A174E', darkPrimary: '#B8C3FF', darkContainer: '#283593', darkOnContainer: '#E0E4FF' },
  { key: 'orange', label: 'Orange', lightPrimary: '#C65102', lightContainer: '#FFDBC9', lightOnContainer: '#341100', darkPrimary: '#FFB68E', darkContainer: '#933800', darkOnContainer: '#FFDBC9' },
  { key: 'cyan', label: 'Cyan', lightPrimary: '#006689', lightContainer: '#C3E8FF', lightOnContainer: '#001E2C', darkPrimary: '#7AD0FF', darkContainer: '#004D68', darkOnContainer: '#C3E8FF' },
  { key: 'emerald', label: 'Emerald', lightPrimary: '#006D43', lightContainer: '#8BF8C0', lightOnContainer: '#002111', darkPrimary: '#6EDBA4', darkContainer: '#005231', darkOnContainer: '#8BF8C0' },
  { key: 'violet', label: 'Violet', lightPrimary: '#7C4DFF', lightContainer: '#EADFFF', lightOnContainer: '#23005C', darkPrimary: '#CFBCFF', darkContainer: '#5E35B1', darkOnContainer: '#EADFFF' },
  { key: 'crimson', label: 'Crimson', lightPrimary: '#C62828', lightContainer: '#FFD9D6', lightOnContainer: '#410004', darkPrimary: '#FF8A80', darkContainer: '#8E0000', darkOnContainer: '#FFD9D6' },
  { key: 'slate', label: 'Slate', lightPrimary: '#455A64', lightContainer: '#DDE5EA', lightOnContainer: '#102027', darkPrimary: '#B0BEC5', darkContainer: '#263238', darkOnContainer: '#DDE5EA' },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function blendHex(baseHex: string, tintHex: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(baseHex);
  const [r2, g2, b2] = hexToRgb(tintHex);
  const inv = 1 - ratio;
  const r = Math.max(0, Math.min(255, Math.round(r1 * inv + r2 * ratio)));
  const g = Math.max(0, Math.min(255, Math.round(g1 * inv + g2 * ratio)));
  const b = Math.max(0, Math.min(255, Math.round(b1 * inv + b2 * ratio)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function resolvePalette(mode: ThemeMode, colorKey: string, amoled: boolean, systemPrefersDark: boolean): ThemePalette {
  const isDark = mode === 'dark' || (mode === 'system' && systemPrefersDark);
  const isAmoled = isDark && amoled;
  const spec = COLOR_SPECS.find((s) => s.key === colorKey) || COLOR_SPECS[0];

  const primary = isDark ? spec.darkPrimary : spec.lightPrimary;
  const primaryContainer = isDark ? spec.darkContainer : spec.lightContainer;
  const onPrimaryContainer = isDark ? spec.darkOnContainer : spec.lightOnContainer;

  const background = isAmoled
    ? '#000000'
    : isDark
    ? blendHex('#0D0F14', primary, 0.16)
    : blendHex('#FFFFFF', primary, 0.12);
  const surface = isAmoled
    ? '#000000'
    : isDark
    ? blendHex('#13161E', primary, 0.23)
    : blendHex('#FFFFFF', primary, 0.19);
  const surfaceContainer = isAmoled
    ? blendHex('#0C0D12', primary, 0.2)
    : isDark
    ? blendHex('#1A1E29', primary, 0.3)
    : blendHex('#FFFFFF', primary, 0.25);
  const surfaceElevated = isAmoled
    ? blendHex('#121319', primary, 0.22)
    : isDark
    ? blendHex('#202533', primary, 0.26)
    : blendHex('#FFFFFF', primary, 0.16);
  const onSurface = isDark ? '#F6F7FB' : '#0B0B10';
  const onSurfaceVariant = isDark
    ? blendHex('#B4B6C2', primary, 0.14)
    : blendHex('#3E404C', primary, 0.18);
  const outline = isDark
    ? blendHex('#5B5F70', primary, 0.28)
    : blendHex('#757885', primary, 0.28);

  return {
    key: spec.key,
    isDark,
    isAmoled,
    primary,
    primaryContainer,
    onPrimaryContainer,
    background,
    surface,
    surfaceContainer,
    surfaceElevated,
    onSurface,
    onSurfaceVariant,
    outline,
  };
}

export function applyPaletteToDocument(p: ThemePalette) {
  const root = document.documentElement;
  root.classList.toggle('dark', p.isDark);
  root.style.setProperty('--ff-bg', p.background);
  root.style.setProperty('--ff-surface', p.surface);
  root.style.setProperty('--ff-surface-container', p.surfaceContainer);
  root.style.setProperty('--ff-surface-elevated', p.surfaceElevated);
  root.style.setProperty('--ff-primary', p.primary);
  root.style.setProperty('--ff-primary-container', p.primaryContainer);
  root.style.setProperty('--ff-on-primary-container', p.onPrimaryContainer);
  root.style.setProperty('--ff-on-surface', p.onSurface);
  root.style.setProperty('--ff-on-surface-variant', p.onSurfaceVariant);
  root.style.setProperty('--ff-outline', p.outline);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', p.background);
  }
}
