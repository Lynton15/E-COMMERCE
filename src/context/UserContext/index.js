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
  let session = readStorage(STORAGE_KEYS.authSession, null)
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
    getSession: () => session,
    async register(user) {
      const users = readStorage(STORAGE_KEYS.authUsers, [])
      const email = String(user.email || '').trim().toLowerCase()
      if (users.some((item) => item.email.toLowerCase() === email)) {
        throw new Error('An account already exists with this email.')
      }
      const age = Number(user.age)
      const account = {
        ...user,
        email,
        age,
        womenExperienceEligible:
          String(user.gender || '').toLowerCase() === 'female' &&
          age >= 18 &&
          age <= 25,
      }
      users.push(account)
      writeStorage(STORAGE_KEYS.authUsers, users)
      state = { ...DEFAULT_USER, ...account }
      session = { email, womenExperienceEligible: account.womenExperienceEligible }
      writeStorage(STORAGE_KEYS.authSession, session)
      notify()
      return state
    },
    async login({ email, password }) {
      const normalizedEmail = String(email || '').trim().toLowerCase()
      const users = readStorage(STORAGE_KEYS.authUsers, [])
      const account = users.find(
        (item) =>
          item.email.toLowerCase() === normalizedEmail &&
          item.password === String(password || ''),
      )
      if (!account) throw new Error('Email or password is incorrect.')
      state = { ...DEFAULT_USER, ...account }
      session = {
        email: normalizedEmail,
        womenExperienceEligible: Boolean(account.womenExperienceEligible),
      }
      writeStorage(STORAGE_KEYS.authSession, session)
      notify()
      return state
    },
    logout() {
      session = null
      localStorage.removeItem(STORAGE_KEYS.authSession)
      state = { ...DEFAULT_USER }
      notify()
    },
    async updateUser(user) {
      const updatedUser = await updateUserApi({ ...state, ...user })
      state = { ...state, ...updatedUser }
      notify()
      return state
    },
  }
}
