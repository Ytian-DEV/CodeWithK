export type ThemeId = 'dark' | 'light';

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
 * Extensible theme registry. Future developer themes (e.g. Tokyo Night, Catppuccin)
 * can be added here alongside matching `[data-theme="<id>"]` blocks in `themes.css`.
 */
export const THEME_REGISTRY: ThemeDefinition[] = [
  {
    id: 'dark',
    name: 'Velvet Obsidian',
    description: 'Deep slate studio canvas with crisp 1px hairlines and Sakura glow.',
    previewBg: '#09080C',
    previewSurface: '#111015',
    previewAccent: '#F6A9C6',
    previewInk: '#F8F7FA',
  },
  {
    id: 'light',
    name: 'Silk White',
    description: 'High-clarity light paper workspace framed inside the Obsidian shell.',
    previewBg: '#FAF9FB',
    previewSurface: '#FFFFFF',
    previewAccent: '#F28CB4',
    previewInk: '#14101A',
  },
];
