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
  gender: 'neutral',
}

export function createUserStore() {
  const users = readStorage(STORAGE_KEYS.authUsers, [])
  let session = readStorage(STORAGE_KEYS.authSession, null)
  const savedUser = readStorage(STORAGE_KEYS.user, {})
  const savedValues =
    savedUser && typeof savedUser === 'object' && !Array.isArray(savedUser)
      ? Object.fromEntries(
          Object.entries(savedUser).filter(([, value]) => value),
        )
      : {}
  const sessionAccount = session?.email
    ? users.find((item) => item.email.toLowerCase() === session.email.toLowerCase())
    : null
  let state = sessionAccount
    ? { ...DEFAULT_USER, ...sessionAccount }
    : { ...DEFAULT_USER, ...savedValues }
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
        gender: ['female', 'male', 'neutral'].includes(String(user.gender).toLowerCase())
          ? String(user.gender).toLowerCase()
          : 'neutral',
      }
      users.push(account)
      writeStorage(STORAGE_KEYS.authUsers, users)
      state = { ...DEFAULT_USER, ...account }
      session = { email, gender: account.gender }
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
        gender: ['female', 'male', 'neutral'].includes(String(account.gender).toLowerCase())
          ? String(account.gender).toLowerCase()
          : 'neutral',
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
