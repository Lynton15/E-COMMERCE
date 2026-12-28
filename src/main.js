import './style.css'
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createRoot } from 'react-dom/client'
import {
  HashRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  getInitialCustomerProfile,
  learnCustomerProfile,
  setCustomerProfile,
  setupDynamicNavigation,
} from './components/navigation/index.js'
import { setupHeader } from './components/header/index.js'
import { createCommerceStore } from './context/CartContext/index.js'
import { createThemeController } from './context/ThemeContext/index.js'
import { createUIConfigStore } from './context/UIConfigContext/index.js'
import { createUserStore } from './context/UserContext/index.js'
import { setupHome } from './pages/Home/index.js'
import { setupProductsPage } from './pages/Products/index.js'
import { setupProductDetailsPage } from './pages/ProductDetails/index.js'
import { setupCartPage } from './pages/Cart/index.js'
import { setupCheckoutPage } from './pages/Checkout/index.js'
import { setupWishlistPage } from './pages/Wishlist/index.js'
import { setupOrdersPage } from './pages/Orders/index.js'
import { setupProfilePage } from './pages/Profile/index.js'
import { setupCustomizePage } from './pages/Customize/index.js'
import { fetchProduct } from './utils/index.js'

const h = React.createElement

function Header({ store, onSearch }) {
  const ref = useRef(null)
  const apiRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    apiRef.current = setupHeader(ref.current, {
      cartCount: store.getCartCount(),
      wishlistCount: store.getState().wishlist.length,
    }, onSearch)

    return store.subscribe((state) => {
      apiRef.current?.updateCounts({
        cartCount: state.cart.reduce(
          (count, item) => count + item.quantity,
          0,
        ),
        wishlistCount: state.wishlist.length,
      })
    })
  }, [store, onSearch])

  useEffect(() => {
    const route = location.pathname.slice(1) || 'home'
    apiRef.current?.setActive(route)
  }, [location.pathname])

  return h('div', { id: 'store-header', ref })
}

function Navigation({ profile, updateProfile, learnProfile, uiConfigStore }) {
  const ref = useRef(null)
  const apiRef = useRef(null)

  useEffect(() => {
    apiRef.current = setupDynamicNavigation(
      ref.current,
      profile,
      updateProfile,
      learnProfile,
      uiConfigStore.getConfig().navigationShortcuts,
    )
    return uiConfigStore.subscribe((config) =>
      apiRef.current?.setShortcuts(config.navigationShortcuts),
    )
  }, [updateProfile, learnProfile, uiConfigStore])

  useEffect(() => {
    apiRef.current?.setProfile(profile)
  }, [profile])

  return h('div', { id: 'dynamic-navigation', ref })
}

function HomeRoute({ profile, learnProfile, handleProductAction }) {
  const ref = useRef(null)
  const apiRef = useRef(null)
  const [searchParams] = useSearchParams()
  const section = searchParams.get('section')

  useEffect(() => {
    apiRef.current = setupHome(
      ref.current,
      profile,
      learnProfile,
      handleProductAction,
    )
  }, [learnProfile, handleProductAction])

  useEffect(() => {
    apiRef.current?.render(profile)
  }, [profile])

  useEffect(() => {
    if (!section) return
    window.requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  }, [section, profile])

  return h('div', { id: 'home-page', ref })
}

function ProductsRoute({ pageMode, handleProductAction }) {
  const ref = useRef(null)
  const [searchParams] = useSearchParams()

  useEffect(() => {
    let active = true
    setupProductsPage(ref.current, {
      query: searchParams.get('query') || '',
      category: searchParams.get('category') || '',
      filters: Object.fromEntries(searchParams),
      pageMode,
      onAddToCart: (id) => handleProductAction('add', id),
      onWishlist: (id) => handleProductAction('wishlist', id),
      isActive: () => active,
    })
    return () => {
      active = false
    }
  }, [searchParams, pageMode, handleProductAction])

  return h('div', { ref })
}

function ProductDetailsRoute({ profile, handleProductAction }) {
  const ref = useRef(null)
  const { id } = useParams()

  useEffect(() => {
    let active = true
    setupProductDetailsPage(ref.current, {
      productId: id,
      profile,
      onAddToCart: (productId) =>
        handleProductAction('add', productId),
      onBuyNow: (productId) =>
        handleProductAction('buy', productId),
      onWishlist: (productId) =>
        handleProductAction('wishlist', productId),
      isActive: () => active,
    })
    return () => {
      active = false
    }
  }, [id, profile, handleProductAction])

  return h('div', { ref })
}

function StorePageRoute({ store, userStore, uiConfigStore, themeController, profile, updateProfile, notify }) {
  const ref = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const route = location.pathname.slice(1) || 'home'
    if (route === 'cart') setupCartPage(ref.current, { store })
    if (route === 'checkout') {
      setupCheckoutPage(ref.current, {
        store,
        userStore,
        profile,
        onOrderPlaced: (order) => {
          notify(`Order ${order.id} placed.`)
          navigate(`/order-success/${order.id}`)
        },
      })
    }
    if (route === 'wishlist') setupWishlistPage(ref.current, { store })
    if (route === 'orders') setupOrdersPage(ref.current, { store })
    if (route === 'profile') {
      setupProfilePage(ref.current, {
        userStore,
        profile,
        onUpdate: () => notify('Account details saved.'),
      })
    }
    if (route === 'customize') {
      setupCustomizePage(ref.current, {
        uiConfigStore,
        themeController,
        currentProfile: profile,
        onProfileChange: updateProfile,
      })
    }
  }, [location.pathname, store, userStore, uiConfigStore, themeController, profile, updateProfile, notify, navigate])

  return h('div', { ref })
}

function AuthRoute({ mode, userStore, notify }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    try {
      const user = Object.fromEntries(new FormData(event.currentTarget))
      await userStore.updateUser(user)
      notify(mode === 'register' ? 'Account created.' : 'Signed in.')
      navigate('/profile')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return h(
    'section',
    { className: 'auth-page' },
    h('div', { className: 'page-header' },
      h('p', { className: 'page-header__eyebrow' }, 'E-Commerce'),
      h('h1', null, mode === 'register' ? 'Create account' : 'Sign in'),
      h('p', null, mode === 'register'
        ? 'Create a local demo account for a personalized experience.'
        : 'Sign in to access your saved account details.')
    ),
    h('form', { className: 'auth-form', onSubmit: submit },
      mode === 'register'
        ? h('label', null,
          h('span', null, 'Name'),
          h('input', { name: 'name', required: true })
        )
        : null,
      h('label', null,
        h('span', null, 'Email'),
        h('input', { name: 'email', type: 'email', required: true })
      ),
      h('label', null,
        h('span', null, 'Password'),
        h('input', { name: 'password', type: 'password', minLength: 6, required: true })
      ),
      error ? h('p', { role: 'alert', className: 'form-status' }, error) : null,
      h('button', { className: 'primary-button', type: 'submit' },
        mode === 'register' ? 'Create account' : 'Sign in')
    )
  )
}

function OrderSuccessRoute() {
  const { id } = useParams()
  return h(
    'section',
    { className: 'empty-state' },
    h('h1', null, 'Order confirmed'),
    h('p', null, `Your order ${id} has been placed.`),
    h('a', { className: 'primary-button', href: '#orders' }, 'View orders')
  )
}

function App() {
  const store = useMemo(() => createCommerceStore(), [])
  const userStore = useMemo(() => createUserStore(), [])
  const uiConfigStore = useMemo(() => createUIConfigStore(), [])
  const themeController = useMemo(() => createThemeController(), [])
  const initialProfile = useMemo(() => getInitialCustomerProfile(), [])
  const [profile, setProfile] = useState(initialProfile)
  const [notice, setNotice] = useState({ message: '', error: false })
  const noticeTimer = useRef(null)

  const notify = useCallback((message, error = false) => {
    window.clearTimeout(noticeTimer.current)
    setNotice({ message, error })
    noticeTimer.current = window.setTimeout(
      () => setNotice({ message: '', error: false }),
      3500,
    )
  }, [])

  const updateProfile = useCallback((nextProfile) => {
    setCustomerProfile(nextProfile)
    setProfile(nextProfile)
  }, [])

  const learnProfile = useCallback((signal) => {
    const learnedProfile = learnCustomerProfile(signal)
    if (learnedProfile) updateProfile(learnedProfile)
  }, [updateProfile])

  const handleSearch = useCallback(({ query, category }) => {
    const params = new URLSearchParams()
    if (query) params.set('query', query)
    if (category) params.set('category', category)
    window.location.hash = `products?${params.toString()}`
  }, [])

  const handleProductAction = useCallback(async (action, productOrId) => {
    try {
      const product =
        typeof productOrId === 'object'
          ? productOrId
          : await fetchProduct(productOrId)
      if (action === 'add') {
        store.addToCart(product)
        notify(`${product.name} added to cart.`)
        return true
      }
      if (action === 'buy') {
        store.addToCart(product)
        window.location.hash = 'checkout'
        return true
      }
      if (action === 'wishlist') {
        const saved = store.toggleWishlist(product)
        notify(saved ? `${product.name} saved.` : `${product.name} removed.`)
        return saved
      }
      if (action === 'details') {
        window.location.hash = `product/${product.id}`
        return true
      }
    } catch (error) {
      notify(error.message, true)
      return false
    }
  }, [store, notify])

  useEffect(() => {
    themeController.apply(profile)
  }, [profile, themeController])

  useEffect(() => {
    const config = uiConfigStore.getConfig()
    document.documentElement.dataset.layout = config.layout
    document.documentElement.dataset.accessibility =
      config.accessibility.highContrast ? 'high-contrast' : ''
    document.documentElement.dataset.largeText =
      config.accessibility.largeText ? 'large-text' : ''
    document.documentElement.dataset.largerButtons =
      config.accessibility.largerButtons ? 'larger-buttons' : ''
    document.documentElement.style.setProperty(
      '--motion',
      config.accessibility.reducedMotion ? '0s' : '0.2s',
    )
  }, [uiConfigStore])

  const commonProps = {
    profile,
    updateProfile,
    learnProfile,
    handleProductAction,
  }

  return h(
    HashRouter,
    null,
    h(Header, { store, onSearch: handleSearch }),
    h(Navigation, {
      profile,
      updateProfile,
      learnProfile,
      uiConfigStore,
    }),
    notice.message
      ? h('div', {
          id: 'store-notice',
          className: notice.error
            ? 'store-notice store-notice--error'
            : 'store-notice',
          role: 'status',
        }, notice.message)
      : h('div', { id: 'store-notice' }),
    h(
      'main',
      { id: 'page-content' },
      h(
        Routes,
        null,
        h(Route, {
          path: '/',
          element: h(HomeRoute, commonProps),
        }),
        h(Route, {
          path: '/home',
          element: h(HomeRoute, commonProps),
        }),
        h(Route, {
          path: '/products',
          element: h(ProductsRoute, {
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/search',
          element: h(ProductsRoute, {
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/categories',
          element: h(ProductsRoute, {
            pageMode: 'quick-categories',
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/quick-categories',
          element: h(ProductsRoute, {
            pageMode: 'quick-categories',
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/trending-products',
          element: h(ProductsRoute, {
            pageMode: 'trending-products',
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/new-arrivals',
          element: h(ProductsRoute, {
            pageMode: 'new-arrivals',
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/product/:id',
          element: h(ProductDetailsRoute, {
            profile,
            handleProductAction,
          }),
        }),
        h(Route, {
          path: '/cart',
          element: h(StorePageRoute, {
            store,
            userStore,
            uiConfigStore,
            themeController,
            profile,
            updateProfile,
            notify,
          }),
        }),
        h(Route, {
          path: '/checkout',
          element: h(StorePageRoute, {
            store,
            userStore,
            uiConfigStore,
            themeController,
            profile,
            updateProfile,
            notify,
          }),
        }),
        h(Route, {
          path: '/wishlist',
          element: h(StorePageRoute, {
            store,
            userStore,
            uiConfigStore,
            themeController,
            profile,
            updateProfile,
            notify,
          }),
        }),
        h(Route, {
          path: '/orders',
          element: h(StorePageRoute, {
            store,
            userStore,
            uiConfigStore,
            themeController,
            profile,
            updateProfile,
            notify,
          }),
        }),
        h(Route, {
          path: '/profile',
          element: h(StorePageRoute, {
            store,
            userStore,
            uiConfigStore,
            themeController,
            profile,
            updateProfile,
            notify,
          }),
        }),
        h(Route, {
          path: '/customize',
          element: h(StorePageRoute, {
            store,
            userStore,
            uiConfigStore,
            themeController,
            profile,
            updateProfile,
            notify,
          }),
        }),
        h(Route, {
          path: '/login',
          element: h(AuthRoute, {
            mode: 'login',
            userStore,
            notify,
          }),
        }),
        h(Route, {
          path: '/register',
          element: h(AuthRoute, {
            mode: 'register',
            userStore,
            notify,
          }),
        }),
        h(Route, {
          path: '/order-success/:id',
          element: h(OrderSuccessRoute),
        }),
        h(Route, {
          path: '*',
          element: h(HomeRoute, commonProps),
        }),
      ),
    ),
    h('footer', { className: 'store-footer' },
      h('div', { className: 'store-footer__grid' },
        h('section', null,
          h('h2', null, 'Shop with confidence'),
          h('p', null, 'Secure checkout, clear pricing, and easy returns.')
        ),
        h('section', null,
          h('h2', null, 'Delivery'),
          h('p', null, 'Track orders, view delivery estimates, and choose convenient payment options.')
        ),
        h('section', null,
          h('h2', null, 'Customer support'),
          h('p', null, 'Get help with orders, returns, account details, and product questions.')
        ),
        h('section', null,
          h('h2', null, 'About this store'),
          h('p', null, 'A responsive adaptive storefront with demo products and API-ready data services.')
        )
      ),
      h('p', { className: 'store-footer__copy' }, '© 2026 E-Commerce. All rights reserved.')
    ),
  )
}

createRoot(document.querySelector('#app')).render(h(App))
