import {
  createOrderApi,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../../utils/index.js'

const readArray = (key) => {
  const value = readStorage(key, [])
  return Array.isArray(value) ? value : []
}

const readArrayOrNull = (key) => {
  const value = readStorage(key, null)
  return Array.isArray(value) ? value : null
}

const createInitialState = () => ({
  cart: readArray(STORAGE_KEYS.cart),
  wishlist: readArray(STORAGE_KEYS.wishlist),
  orders: readArray(STORAGE_KEYS.orders),
  savedForLater: readArray(STORAGE_KEYS.savedForLater),
})

export function createCommerceStore() {
  let state = createInitialState()
  let activeAccount = null
  const listeners = new Set()

  const persist = () => {
    const suffix = activeAccount ? `:${activeAccount}` : ''
    writeStorage(`${STORAGE_KEYS.cart}${suffix}`, state.cart)
    writeStorage(`${STORAGE_KEYS.wishlist}${suffix}`, state.wishlist)
    writeStorage(`${STORAGE_KEYS.orders}${suffix}`, state.orders)
    writeStorage(`${STORAGE_KEYS.savedForLater}${suffix}`, state.savedForLater)
  }

  const notify = () => {
    persist()
    listeners.forEach((listener) => listener(state))
  }

  const updateCart = (cart) => {
    state = { ...state, cart }
    notify()
  }

  return {
    setAccount(email) {
      activeAccount = email ? String(email).trim().toLowerCase() : 'guest'
      const suffix = activeAccount ? `:${activeAccount}` : ''
      const guestKeys = [
        `${STORAGE_KEYS.cart}${suffix}`,
        `${STORAGE_KEYS.wishlist}${suffix}`,
        `${STORAGE_KEYS.orders}${suffix}`,
        `${STORAGE_KEYS.savedForLater}${suffix}`,
      ]
      const globalKeys = [
        STORAGE_KEYS.cart,
        STORAGE_KEYS.wishlist,
        STORAGE_KEYS.orders,
        STORAGE_KEYS.savedForLater,
      ]
      if (activeAccount === 'guest') {
        guestKeys.forEach((guestKey, index) => {
          if (readArrayOrNull(guestKey) === null) {
            const globalValue = readArrayOrNull(globalKeys[index])
            if (globalValue !== null) writeStorage(guestKey, globalValue)
          }
        })
      }
      state = {
        cart: readArray(`${STORAGE_KEYS.cart}${suffix}`),
        wishlist: readArray(`${STORAGE_KEYS.wishlist}${suffix}`),
        orders: readArray(`${STORAGE_KEYS.orders}${suffix}`),
        savedForLater: readArray(`${STORAGE_KEYS.savedForLater}${suffix}`),
      }
      listeners.forEach((listener) => listener(state))
    },
    subscribe(listener) {
      listeners.add(listener)
      listener(state)
      return () => listeners.delete(listener)
    },
    getState: () => state,
    getCartCount: () =>
      state.cart.reduce((count, item) => count + item.quantity, 0),
    getCartTotal: () =>
      state.cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
    addToCart(product) {
      const quantity = Math.max(1, Number(product.quantity) || 1)
      const existingItem = state.cart.find((item) => item.id === product.id)
      const cart = existingItem
        ? state.cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...state.cart, { ...product, quantity }]
      updateCart(cart)
    },
    updateQuantity(productId, quantity) {
      const normalizedQuantity = Math.max(0, Number(quantity) || 0)
      updateCart(
        normalizedQuantity
          ? state.cart.map((item) =>
              item.id === productId
                ? { ...item, quantity: normalizedQuantity }
                : item,
            )
          : state.cart.filter((item) => item.id !== productId),
      )
    },
    removeFromCart(productId) {
      updateCart(state.cart.filter((item) => item.id !== productId))
    },
    saveForLater(productId) {
      const item = state.cart.find((cartItem) => cartItem.id === productId)
      if (!item) return false
      state = {
        ...state,
        cart: state.cart.filter((cartItem) => cartItem.id !== productId),
        savedForLater: [
          ...state.savedForLater.filter(
            (savedItem) => savedItem.id !== productId,
          ),
          item,
        ],
      }
      notify()
      return true
    },
    moveSavedToCart(productId) {
      const item = state.savedForLater.find(
        (savedItem) => savedItem.id === productId,
      )
      if (!item) return false
      state = {
        ...state,
        savedForLater: state.savedForLater.filter(
          (savedItem) => savedItem.id !== productId,
        ),
      }
      this.addToCart(item)
      return true
    },
    toggleWishlist(product) {
      const isSaved = state.wishlist.some((item) => item.id === product.id)
      state = {
        ...state,
        wishlist: isSaved
          ? state.wishlist.filter((item) => item.id !== product.id)
          : [...state.wishlist, product],
      }
      notify()
      return !isSaved
    },
    isInWishlist(productId) {
      return state.wishlist.some((item) => item.id === productId)
    },
    async placeOrder(details) {
      if (!state.cart.length) throw new Error('Your cart is empty')

      const order = await createOrderApi({
        customer: details,
        items: state.cart,
        total: this.getCartTotal(),
      })
      state = {
        ...state,
        cart: [],
        orders: [order, ...state.orders],
      }
      notify()
      return order
    },
  }
}
