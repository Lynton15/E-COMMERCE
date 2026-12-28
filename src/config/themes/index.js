export const THEME_TOKENS = Object.freeze({
  minimal: {
    primary: '#182620',
    secondary: '#547268',
    background: '#f4f2ee',
    surface: '#ffffff',
    text: '#17221f',
    border: '#d9dedb',
    cta: '#19664c',
    typography: "Inter, ui-sans-serif, system-ui, sans-serif",
    radius: '10px',
    shadow: '0 12px 32px rgba(24, 38, 32, 0.08)',
    spacing: '24px',
    motion: '0.2s',
  },
  vibrant: {
    primary: '#202421',
    secondary: '#6f5f53',
    background: '#f8f5f1',
    surface: '#ffffff',
    text: '#202421',
    border: '#ddd7d0',
    cta: '#b7442d',
    typography: "Inter, ui-sans-serif, system-ui, sans-serif",
    radius: '8px',
    shadow: '0 12px 28px rgba(183, 68, 45, 0.12)',
    spacing: '22px',
    motion: '0.18s',
  },
  premium: {
    primary: '#1e2832',
    secondary: '#8a7357',
    background: '#f5f2ec',
    surface: '#ffffff',
    text: '#20272d',
    border: '#ded8ce',
    cta: '#2c343c',
    typography: "Inter, ui-sans-serif, system-ui, sans-serif",
    radius: '3px',
    shadow: '0 8px 24px rgba(30, 40, 50, 0.07)',
    spacing: '36px',
    motion: '0.35s',
  },
  accessibility: {
    primary: '#111111',
    secondary: '#333333',
    background: '#ffffff',
    surface: '#ffffff',
    text: '#111111',
    border: '#111111',
    cta: '#0057b8',
    typography: "Arial, Helvetica, sans-serif",
    radius: '6px',
    shadow: 'none',
    spacing: '32px',
    motion: '0s',
  },
  dark: {
    primary: '#101311',
    secondary: '#94a89f',
    background: '#171c19',
    surface: '#222924',
    text: '#f2f4f3',
    border: '#3b4540',
    cta: '#63b191',
    typography: "Inter, ui-sans-serif, system-ui, sans-serif",
    radius: '10px',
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
