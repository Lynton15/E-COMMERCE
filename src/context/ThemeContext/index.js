import {
  applyProfileTheme,
  applyTheme,
  getThemeName,
  PROFILE_THEMES,
} from '../../config/themes/index.js'

const THEME_STORAGE_KEY = 'e-commerce-theme'

export function createThemeController(root = document.documentElement) {
  let selectedTheme = null
  try {
    selectedTheme = localStorage.getItem(THEME_STORAGE_KEY)
  } catch (error) {
    console.warn('Theme preference could not be read', error)
  }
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
      try {
        localStorage.setItem(THEME_STORAGE_KEY, selectedTheme)
      } catch (error) {
        console.warn('Theme preference could not be saved', error)
      }
      return applyTheme(selectedTheme, root)
    },
    getTheme() {
      return getThemeName(
        selectedTheme || PROFILE_THEMES[currentProfile] || 'minimal',
      )
    },
    clearSelection() {
      selectedTheme = null
      try {
        localStorage.removeItem(THEME_STORAGE_KEY)
      } catch (error) {
        console.warn('Theme preference could not be cleared', error)
      }
      return applyProfileTheme(currentProfile, root)
    },
  }
}
