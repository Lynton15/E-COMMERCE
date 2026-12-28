export const THEME_TOKENS = Object.freeze({
  minimal: {
    primary: '#34454c',
    secondary: '#6b7140',
    background: '#ebd3a2',
    surface: '#f5e4bd',
    text: '#34454c',
    border: '#c8b47f',
    cta: '#bb7125',
    typography: "'Segoe UI', Arial, sans-serif",
    radius: '16px',
    shadow: '0 10px 28px rgba(52, 69, 76, 0.14)',
    spacing: '24px',
    motion: '0.2s',
  },
  vibrant: {
    primary: '#34454c',
    secondary: '#bb7125',
    background: '#ebd3a2',
    surface: '#f5e4bd',
    text: '#34454c',
    border: '#bb7125',
    cta: '#bb7125',
    typography: "'Trebuchet MS', 'Segoe UI', sans-serif",
    radius: '24px',
    shadow: '0 14px 32px rgba(187, 113, 37, 0.22)',
    spacing: '28px',
    motion: '0.24s',
  },
  premium: {
    primary: '#34454c',
    secondary: '#6b7140',
    background: '#ebd3a2',
    surface: '#f5e4bd',
    text: '#34454c',
    border: '#c8b47f',
    cta: '#6b7140',
    typography: "Georgia, 'Times New Roman', serif",
    radius: '8px',
    shadow: '0 8px 24px rgba(52, 69, 76, 0.10)',
    spacing: '36px',
    motion: '0.35s',
  },
  accessibility: {
    primary: '#34454c',
    secondary: '#6b7140',
    background: '#f5e4bd',
    surface: '#ffffff',
    text: '#111111',
    border: '#34454c',
    cta: '#34454c',
    typography: "'Segoe UI', Arial, sans-serif",
    radius: '8px',
    shadow: 'none',
    spacing: '32px',
    motion: '0s',
  },
  dark: {
    primary: '#34454c',
    secondary: '#6b7140',
    background: '#172126',
    surface: '#243238',
    text: '#f5e4bd',
    border: '#60727a',
    cta: '#bb7125',
    typography: "'Segoe UI', Arial, sans-serif",
    radius: '16px',
    shadow: '0 10px 28px rgba(0, 0, 0, 0.32)',
    spacing: '24px',
    motion: '0.2s',
  },
})

export const PROFILE_THEMES = Object.freeze({
  default: 'minimal',
  'deal-hunter': 'vibrant',
  premium: 'premium',
  'frequent-shopper': 'minimal',
  explorer: 'vibrant',
  accessibility: 'accessibility',
})

export const THEME_NAMES = Object.freeze(Object.keys(THEME_TOKENS))

export function applyTheme(themeName, root = document.documentElement) {
  const normalizedTheme = Object.hasOwn(THEME_TOKENS, themeName)
    ? themeName
    : 'minimal'
  const tokens = THEME_TOKENS[normalizedTheme]

  root.dataset.theme = normalizedTheme
  Object.entries({
    '--color-primary': tokens.primary,
    '--color-secondary': tokens.secondary,
    '--color-background': tokens.background,
    '--color-surface': tokens.surface,
    '--color-text': tokens.text,
    '--color-border': tokens.border,
    '--color-cta': tokens.cta,
    '--font-family': tokens.typography,
    '--radius': tokens.radius,
    '--shadow': tokens.shadow,
    '--spacing': tokens.spacing,
    '--motion': tokens.motion,
  }).forEach(([property, value]) => root.style.setProperty(property, value))

  return normalizedTheme
}

export function getThemeName(themeName) {
  return Object.hasOwn(THEME_TOKENS, themeName) ? themeName : 'minimal'
}

export function applyProfileTheme(profile, root) {
  return applyTheme(PROFILE_THEMES[profile] || 'minimal', root)
}
