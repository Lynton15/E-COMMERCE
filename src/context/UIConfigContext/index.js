import {
  getApiBaseUrl,
  readStorage,
  setApiBaseUrl,
  STORAGE_KEYS,
  writeStorage,
} from '../../utils/index.js'

export function createUIConfigStore() {
  const savedConfig = readStorage(STORAGE_KEYS.uiConfig, {})
  const validSavedConfig =
    savedConfig && typeof savedConfig === 'object' && !Array.isArray(savedConfig)
      ? savedConfig
      : {}
  let state = {
    apiBaseUrl: getApiBaseUrl(),
    layout: 'comfortable',
    navigationShortcuts: '',
    accessibility: {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      largerButtons: false,
    },
    ...validSavedConfig,
    accessibility: {
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      largerButtons: false,
      ...(validSavedConfig.accessibility || {}),
    },
  }
  const listeners = new Set()

  const notify = () => {
    listeners.forEach((listener) => listener(state))
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      listener(state)
      return () => listeners.delete(listener)
    },
    getConfig: () => state,
    updateConfig(config) {
      state = { ...state, ...config }
      if (Object.hasOwn(config, 'apiBaseUrl')) {
        state.apiBaseUrl = setApiBaseUrl(config.apiBaseUrl)
      }
      writeStorage(STORAGE_KEYS.uiConfig, state)
      notify()
      return state
    },
  }
}
