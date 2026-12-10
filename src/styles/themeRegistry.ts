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
 * Extensible theme registry. Default theme is Rose Daylight (`light`),
 * with Velvet Rose (`dark`) toggling cleanly via semantic CSS variables.
 */
export const THEME_REGISTRY: ThemeDefinition[] = [
  {
    id: 'light',
    name: 'Rose Daylight',
    description: 'Blush-white cards, soft sakura backdrops, refracted glass, and rose pink accents.',
    previewBg: '#FDF9FA',
    previewSurface: '#FFFFFF',
    previewAccent: '#D9677F',
    previewInk: '#1D1619',
  },
  {
    id: 'dark',
    name: 'Velvet Rose',
    description: 'Deep plum-obsidian canvas with crisp 1px hairlines and luminous sakura pink glow.',
    previewBg: '#120E13',
    previewSurface: '#1B151D',
    previewAccent: '#EE8BA3',
    previewInk: '#FBF7F9',
  },
];
