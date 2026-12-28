import {
  readStorage,
  STORAGE_KEYS,
  updateUserApi,
  writeStorage,
} from '../../utils/index.js'

const DEFAULT_USER = {
  name: 'Lynton Oreb',
  email: 'lyntu.oreb@gmail.com',
  phone: '09841017906',
  address: '1663, 1st link Rd, T.Nagar, Ram Nagar South, Madipakkam, Chennai, Tamil Nadu 600091',
  city: 'chennai',
  postalCode: '600091',
}

export function createUserStore() {
  const savedUser = readStorage(STORAGE_KEYS.user, {})
  const savedValues =
    savedUser && typeof savedUser === 'object' && !Array.isArray(savedUser)
      ? Object.fromEntries(
          Object.entries(savedUser).filter(([, value]) => value),
        )
      : {}
  let state = { ...DEFAULT_USER, ...savedValues }
  const listeners = new Set()

  const notify = () => {
    writeStorage(STORAGE_KEYS.user, state)
    listeners.forEach((listener) => listener(state))
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      listener(state)
      return () => listeners.delete(listener)
    },
    getUser: () => state,
    async updateUser(user) {
      const updatedUser = await updateUserApi({ ...state, ...user })
      state = { ...state, ...updatedUser }
      notify()
      return state
    },
  }
}
