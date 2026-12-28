import {
  applyProfileTheme,
  applyTheme,
  getThemeName,
  PROFILE_THEMES,
} from '../../config/themes/index.js'

const THEME_STORAGE_KEY = 'e-commerce-theme'

export function createThemeController(root = document.documentElement) {
  let selectedTheme = localStorage.getItem(THEME_STORAGE_KEY)
  let currentProfile = 'default'

  return {
    apply(profile) {
      currentProfile = profile
      const theme = selectedTheme || PROFILE_THEMES[profile] || 'minimal'
      return applyTheme(theme, root)
    },
    applyProfile(profile) {
      currentProfile = profile
      return applyProfileTheme(profile, root)
    },
    setTheme(theme) {
      selectedTheme = getThemeName(theme)
      localStorage.setItem(THEME_STORAGE_KEY, selectedTheme)
      return applyTheme(selectedTheme, root)
    },
    getTheme() {
      return selectedTheme || PROFILE_THEMES[currentProfile] || 'minimal'
    },
    clearSelection() {
      selectedTheme = null
      localStorage.removeItem(THEME_STORAGE_KEY)
      return applyProfileTheme(currentProfile, root)
    },
  }
}
