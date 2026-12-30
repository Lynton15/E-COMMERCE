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
import { setupWomenPage } from './pages/Women/index.js'
import { AuthExperience } from './components/auth/index.js'
import { fetchProduct } from './utils/index.js'
import { getGenderExperience } from './config/genderExperience/index.js'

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

function Navigation({ profile, updateProfile, learnProfile, uiConfigStore, themeController, genderExperience }) {
  const ref = useRef(null)
  const apiRef = useRef(null)

  useEffect(() => {
    apiRef.current = setupDynamicNavigation(
      ref.current,
      profile,
      updateProfile,
      learnProfile,
      uiConfigStore.getConfig().navigationShortcuts,
      themeController,
      genderExperience,
    )
    return uiConfigStore.subscribe((config) =>
      apiRef.current?.setShortcuts(config.navigationShortcuts),
    )
  }, [updateProfile, learnProfile, uiConfigStore, themeController, genderExperience])

  useEffect(() => {
    apiRef.current?.setProfile(profile)
  }, [profile])

  return h('div', { id: 'dynamic-navigation', ref })
}

function HomeRoute({ profile, learnProfile, handleProductAction, genderExperience }) {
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
      genderExperience,
    )
  }, [learnProfile, handleProductAction, genderExperience])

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

function WomenRoute({ handleProductAction, eligible }) {
  const ref = useRef(null)
  const navigate = useNavigate()
  useEffect(() => {
    if (!eligible) {
      navigate('/home', { replace: true })
      return
    }
    let active = true
    setupWomenPage(ref.current, {
      onAddToCart: (id) => handleProductAction('add', id),
      onWishlist: (id) => handleProductAction('wishlist', id),
      isActive: () => active,
    })
    return () => { active = false }
  }, [eligible, handleProductAction, navigate])
  return h('div', { ref })
}

function ProductsRoute({ pageMode, handleProductAction, genderExperience }) {
  const ref = useRef(null)
  const [searchParams] = useSearchParams()

  useEffect(() => {
    let active = true
    setupProductsPage(ref.current, {
      query: searchParams.get('query') || '',
      category: searchParams.get('category') || '',
      filters: Object.fromEntries(searchParams),
      pageMode,
      genderExperience,
      onAddToCart: (id) => handleProductAction('add', id),
      onWishlist: (id) => handleProductAction('wishlist', id),
      isActive: () => active,
    })
    return () => {
      active = false
    }
  }, [searchParams, pageMode, handleProductAction, genderExperience])

  return h('div', { ref })
}

function ProductDetailsRoute({ profile, handleProductAction, genderExperience }) {
  const ref = useRef(null)
  const { id } = useParams()

  useEffect(() => {
    let active = true
    setupProductDetailsPage(ref.current, {
      productId: id,
      profile,
      genderExperience,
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
  }, [id, profile, handleProductAction, genderExperience])

  return h('div', { ref })
}

function StorePageRoute({ store, userStore, uiConfigStore, themeController, profile, updateProfile, notify, onAuthChange }) {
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
        onLogout: () => {
          userStore.logout()
          onAuthChange?.(null)
          navigate('/login')
        },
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

function AuthRoute({ initialMode, userStore, notify, onAuthChange, themeController }) {
  return h(AuthExperience, {
    initialMode,
    userStore,
    notify,
    onAuthChange,
    themeController,
  })
}

function App() {
  const store = useMemo(() => createCommerceStore(), [])
  const userStore = useMemo(() => createUserStore(), [])
  const uiConfigStore = useMemo(() => createUIConfigStore(), [])
  const themeController = useMemo(() => createThemeController(), [])
  const [authSession, setAuthSession] = useState(() => userStore.getSession())
  const genderExperience = getGenderExperience(authSession?.gender).audience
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
          : await fetchProduct(productOrId, genderExperience)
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
  }, [store, notify, genderExperience])

  useEffect(() => {
    themeController.apply(profile)
  }, [profile, themeController])

  useEffect(() => {
    store.setAccount(authSession?.email || null)
  }, [store, authSession?.email])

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
    genderExperience,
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
      themeController,
      genderExperience,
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
          path: '/women',
          element: h(WomenRoute, {
            handleProductAction,
            genderExperience,
            eligible: authSession?.gender === 'female',
          }),
        }),
        h(Route, {
          path: '/products',
          element: h(ProductsRoute, {
            handleProductAction,
            genderExperience,
          }),
        }),
        h(Route, {
          path: '/search',
          element: h(ProductsRoute, {
            handleProductAction,
            genderExperience,
          }),
        }),
        h(Route, {
          path: '/categories',
          element: h(ProductsRoute, {
            pageMode: 'quick-categories',
            handleProductAction,
            genderExperience,
          }),
        }),
        h(Route, {
          path: '/quick-categories',
          element: h(ProductsRoute, {
            pageMode: 'quick-categories',
            handleProductAction,
            genderExperience,
          }),
        }),
        h(Route, {
          path: '/trending-products',
          element: h(ProductsRoute, {
            pageMode: 'trending-products',
            handleProductAction,
            genderExperience,
          }),
        }),
        h(Route, {
          path: '/new-arrivals',
          element: h(ProductsRoute, {
            pageMode: 'new-arrivals',
            handleProductAction,
            genderExperience,
          }),
        }),
        h(Route, {
          path: '/product/:id',
          element: h(ProductDetailsRoute, {
            profile,
            handleProductAction,
            genderExperience,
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
            onAuthChange: setAuthSession,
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
            initialMode: 'login',
            userStore,
            notify,
            onAuthChange: setAuthSession,
            themeController,
          }),
        }),
        h(Route, {
          path: '/register',
          element: h(AuthRoute, {
            initialMode: 'signup',
            userStore,
            notify,
            onAuthChange: setAuthSession,
            themeController,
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
