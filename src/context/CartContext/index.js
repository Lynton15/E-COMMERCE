import {
  createOrderApi,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../../utils/index.js'

const createInitialState = () => ({
  cart: readStorage(STORAGE_KEYS.cart, []),
  wishlist: readStorage(STORAGE_KEYS.wishlist, []),
  orders: readStorage(STORAGE_KEYS.orders, []),
})

export function createCommerceStore() {
  let state = createInitialState()
  const listeners = new Set()

  const persist = () => {
    writeStorage(STORAGE_KEYS.cart, state.cart)
    writeStorage(STORAGE_KEYS.wishlist, state.wishlist)
    writeStorage(STORAGE_KEYS.orders, state.orders)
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
      const existingItem = state.cart.find((item) => item.id === product.id)
      const cart = existingItem
        ? state.cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...state.cart, { ...product, quantity: 1 }]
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
