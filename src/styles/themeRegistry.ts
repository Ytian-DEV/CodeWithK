export type ThemeId = 'light' | 'dark';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  previewBg: string;
  previewSurface: string;
  previewAccent: string;
  previewInk: string;
}

/**
 * Extensible theme registry. Default theme is Warm Daylight (`light`),
 * with Velvet Obsidian (`dark`) toggling cleanly via semantic CSS variables.
 */
export const THEME_REGISTRY: ThemeDefinition[] = [
  {
    id: 'light',
    name: 'Warm Daylight',
    description: 'Off-white cards, soft pastel backdrops, generous curves, and warm orange accents.',
    previewBg: '#FAF8F5',
    previewSurface: '#FFFFFF',
    previewAccent: '#E86A33',
    previewInk: '#1C1917',
  },
  {
    id: 'dark',
    name: 'Velvet Obsidian',
    description: 'Deep slate studio canvas with crisp 1px hairlines and luminous warm orange glow.',
    previewBg: '#121118',
    previewSurface: '#1A1822',
    previewAccent: '#F48452',
    previewInk: '#F8F7FA',
  },
];
