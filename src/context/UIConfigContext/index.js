import {
  getApiBaseUrl,
  readStorage,
  setApiBaseUrl,
  STORAGE_KEYS,
  writeStorage,
} from '../../utils/index.js'

export function createUIConfigStore() {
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
    ...readStorage(STORAGE_KEYS.uiConfig, {}),
  }

  return {
    getConfig: () => state,
    updateConfig(config) {
      state = { ...state, ...config }
      if (Object.hasOwn(config, 'apiBaseUrl')) {
        state.apiBaseUrl = setApiBaseUrl(config.apiBaseUrl)
      }
      writeStorage(STORAGE_KEYS.uiConfig, state)
      return state
    },
  }
}
