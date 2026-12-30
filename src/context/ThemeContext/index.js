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
    toggleGlobalTheme(origin) {
      const nextTheme = getThemeName(this.getTheme()) === 'dark'
        ? 'minimal'
        : 'dark'
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      const update = () => this.setTheme(nextTheme)
      if (!document.startViewTransition || reducedMotion) {
        update()
        if (!reducedMotion) {
          root.animate(
            [{ opacity: 0.88 }, { opacity: 1 }],
            { duration: 260, easing: 'ease-out' },
          )
        }
        return nextTheme
      }
      const x = origin?.x ?? window.innerWidth / 2
      const y = origin?.y ?? window.innerHeight / 2
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )
      const transition = document.startViewTransition(update)
      transition.ready.then(() => {
        root.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
          ],
          {
            duration: 650,
            easing: 'cubic-bezier(.22,.75,.25,1)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      return nextTheme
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
