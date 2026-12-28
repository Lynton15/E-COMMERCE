const PROFILE_STORAGE_KEY = 'e-commerce-customer-profile'
const VISIT_STORAGE_KEY = 'e-commerce-has-visited'
const BEHAVIOR_STORAGE_KEY = 'e-commerce-profile-signals'
const PROFILE_SIGNAL_THRESHOLD = 2

const ICON_PATHS = Object.freeze({
  home: '<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M9 20v-6h6v6"/>',
  shop: '<path d="M4 7h16l-2 12H6L4 7Zm3 0 2-4h6l2 4"/>',
  categories: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  wishlist: '<path d="M12 21s-7-4.6-9-8.6C1.2 9 3.4 5.5 7 5.5c2.1 0 3.7 1.2 5 2.8 1.3-1.6 2.9-2.8 5-2.8 3.6 0 5.8 3.5 4 6.9-2 4-9 8.6-9 8.6Z"/>',
  cart: '<path d="M3 4h2l2 11h10l2-8H6M9 20h.01M17 20h.01"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6"/>',
  deals: '<path d="M20 12V5l-7 7-4-4-6 6M20 5h-7"/>',
  price: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  flash: '<path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/>',
  brands: '<path d="M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6l-8-4Z"/>',
  collections: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 3v18M16 3v18M3 8h18M3 16h18"/>',
  reorder: '<path d="M20 7v5h-5M4 17v-5h5M6.1 9A7 7 0 0 1 18.7 7M17.9 15A7 7 0 0 1 5.3 17"/>',
  checkout: '<path d="m4 12 5 5L20 6"/>',
  orders: '<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5"/>',
  trending: '<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
})

const renderIcon = (name) => `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    ${ICON_PATHS[name] || ICON_PATHS.shop}
  </svg>
`

export const CUSTOMER_PROFILES = Object.freeze({
  default: {
    label: 'Default',
    items: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Shop', href: '#shop', icon: 'shop' },
      { label: 'Categories', href: '#quick-categories', icon: 'categories' },
      { label: 'Wishlist', href: '#wishlist', icon: 'wishlist' },
      { label: 'Cart', href: '#cart', icon: 'cart' },
      { label: 'Profile', href: '#profile', icon: 'profile' },
    ],
  },
  'deal-hunter': {
    label: 'Deal Hunter',
    items: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Deals', href: '#flash-sale', icon: 'deals' },
      { label: 'Under ₹999', href: '#flash-sale', icon: 'price' },
      { label: 'Flash Sale', href: '#flash-sale', icon: 'flash' },
      { label: 'Wishlist', href: '#wishlist', icon: 'wishlist' },
      { label: 'Cart', href: '#cart', icon: 'cart' },
    ],
  },
  premium: {
    label: 'Premium Shopper',
    items: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Brands', href: '#favorite-brands', icon: 'brands' },
      { label: 'New Arrivals', href: '#new-arrivals', icon: 'collections' },
      { label: 'Collections', href: '#personalized-collection', icon: 'collections' },
      { label: 'Wishlist', href: '#wishlist', icon: 'wishlist' },
      { label: 'Cart', href: '#cart', icon: 'cart' },
    ],
  },
  'frequent-shopper': {
    label: 'Frequent Shopper',
    items: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Reorder', href: '#frequently-bought-together', icon: 'reorder' },
      { label: 'Quick Checkout', href: '#continue-shopping', icon: 'checkout' },
      { label: 'Orders', href: '#recently-viewed', icon: 'orders' },
      { label: 'For You', href: '#for-you', icon: 'profile' },
      { label: 'Wishlist', href: '#wishlist', icon: 'wishlist' },
      { label: 'Cart', href: '#cart', icon: 'cart' },
    ],
  },
  explorer: {
    label: 'Explorer',
    items: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Trending', href: '#trending-products', icon: 'trending' },
      { label: 'New Arrivals', href: '#new-arrivals', icon: 'collections' },
      { label: 'Categories', href: '#quick-categories', icon: 'categories' },
      { label: 'Wishlist', href: '#wishlist', icon: 'wishlist' },
      { label: 'Cart', href: '#cart', icon: 'cart' },
    ],
  },
  accessibility: {
    label: 'Accessibility Focused',
    items: [
      { label: 'Home', href: '#home', icon: 'home' },
      { label: 'Shop', href: '#recommended-products', icon: 'shop' },
      { label: 'Categories', href: '#quick-categories', icon: 'categories' },
      { label: 'Wishlist', href: '#wishlist', icon: 'wishlist' },
      { label: 'Cart', href: '#cart', icon: 'cart' },
      { label: 'Profile', href: '#profile', icon: 'profile' },
    ],
  },
})

const normalizeProfile = (profile) =>
  Object.hasOwn(CUSTOMER_PROFILES, profile) ? profile : 'default'

export function getCustomerProfile() {
  const profile = localStorage.getItem(PROFILE_STORAGE_KEY)
  return profile && Object.hasOwn(CUSTOMER_PROFILES, profile)
    ? profile
    : null
}

export function getInitialCustomerProfile() {
  const storedProfile = getCustomerProfile()
  if (storedProfile) return storedProfile

  if (!localStorage.getItem(VISIT_STORAGE_KEY)) {
    localStorage.setItem(VISIT_STORAGE_KEY, 'true')
    return 'default'
  }

  return getLearnedCustomerProfile() || 'explorer'
}

export function setCustomerProfile(profile) {
  const normalizedProfile = normalizeProfile(profile)
  if (!Object.hasOwn(CUSTOMER_PROFILES, profile)) {
    throw new TypeError(`Unknown customer profile: ${profile}`)
  }

  localStorage.setItem(PROFILE_STORAGE_KEY, normalizedProfile)
  return normalizedProfile
}

const PROFILE_KEYWORDS = {
  'deal-hunter': [
    'deal',
    'discount',
    'flash sale',
    'offer',
    'price',
    'save',
    'sale',
    'under',
  ],
  premium: [
    'brand',
    'collection',
    'designer',
    'elegant',
    'luxury',
    'premium',
  ],
  'frequent-shopper': [
    'buy again',
    'checkout',
    'order',
    'reorder',
    'repeat',
  ],
  explorer: ['browse', 'category', 'discover', 'explore', 'new', 'trending'],
  accessibility: ['accessible', 'accessibility', 'easy', 'larger', 'simple'],
}

const PROFILE_TARGETS = {
  'flash-sale': 'deal-hunter',
  'wishlist-offers': 'deal-hunter',
  'seasonal-collection': 'deal-hunter',
  'personalized-collection': 'premium',
  'favorite-brands': 'premium',
  'continue-shopping': 'frequent-shopper',
  'frequently-bought-together': 'frequent-shopper',
  'recently-viewed': 'frequent-shopper',
  'trending-products': 'explorer',
  'quick-categories': 'explorer',
  'new-arrivals': 'explorer',
  profile: 'accessibility',
}

const classifySignal = (signal) => {
  const value = String(signal?.value || '').trim().toLowerCase()
  if (!value) return null

  if (signal?.type === 'selection') {
    const target = value.match(/#([a-z-]+)/)?.[1]
    if (target && PROFILE_TARGETS[target]) return PROFILE_TARGETS[target]
  }

  return Object.entries(PROFILE_KEYWORDS).find(([, keywords]) =>
    keywords.some((keyword) => value.includes(keyword)),
  )?.[0]
}

const readBehaviorSignals = () => {
  const storedSignals = localStorage.getItem(BEHAVIOR_STORAGE_KEY)
  if (!storedSignals) return {}

  const signals = JSON.parse(storedSignals)
  if (!signals || typeof signals !== 'object' || Array.isArray(signals)) {
    throw new TypeError('Saved customer behavior signals are invalid')
  }
  return signals
}

export function getLearnedCustomerProfile() {
  const signals = readBehaviorSignals()
  const [profile, score] =
    Object.entries(signals).sort((left, right) => right[1] - left[1])[0] ||
    []

  return profile &&
    Object.hasOwn(CUSTOMER_PROFILES, profile) &&
    score >= PROFILE_SIGNAL_THRESHOLD
    ? profile
    : null
}

export function learnCustomerProfile(signal) {
  if (getCustomerProfile()) return null

  const profile = classifySignal(signal)
  if (!profile) return null

  const signals = readBehaviorSignals()
  signals[profile] = (signals[profile] || 0) + 1
  localStorage.setItem(BEHAVIOR_STORAGE_KEY, JSON.stringify(signals))

  const learnedProfile = getLearnedCustomerProfile()
  if (!learnedProfile) return null

  setCustomerProfile(learnedProfile)
  localStorage.removeItem(BEHAVIOR_STORAGE_KEY)
  return learnedProfile
}

export function setupDynamicNavigation(
  container,
  initialProfile,
  onProfileChange,
  onBehavior,
  onSearch,
) {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('A navigation container element is required')
  }

  let activeProfile = normalizeProfile(
    initialProfile || getCustomerProfile(),
  )

  container.classList.add('dynamic-navigation')
  container.innerHTML = `
    <button class="dynamic-navigation__toggle" type="button" aria-expanded="false" aria-controls="customer-navigation-menu">
      ${renderIcon('menu')}<span>Menu</span>
    </button>
    <nav aria-label="Customer navigation">
      <ul id="customer-navigation-menu" class="dynamic-navigation__menu"></ul>
    </nav>
  `

  const menu = container.querySelector('.dynamic-navigation__menu')
  const toggle = container.querySelector('.dynamic-navigation__toggle')

  const syncActiveState = () => {
    const currentHash = window.location.hash || '#home'
    menu.querySelectorAll('a[href]').forEach((link) => {
      link.toggleAttribute(
        'aria-current',
        link.getAttribute('href') === currentHash,
      )
    })
  }

  const renderNavigation = (profile) => {
    activeProfile = normalizeProfile(profile)
    const profileConfig = CUSTOMER_PROFILES[activeProfile]

    container.dataset.profile = activeProfile
    menu.replaceChildren(
      ...profileConfig.items.map((item, index) => {
        const listItem = document.createElement('li')
        const link = document.createElement('a')

        link.href = item.href
        link.innerHTML = `${renderIcon(item.icon)}<span>${item.label}</span>`
        if (index === 0) {
          link.setAttribute('aria-current', 'page')
        }

        listItem.append(link)
        return listItem
      }),
    )
  }

  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]')
    if (!link) return

    onBehavior?.({
      type: 'selection',
      value: `${link.textContent.trim()} ${link.getAttribute('href')}`,
    })

  })

  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('dynamic-navigation__menu--open')
    toggle.setAttribute('aria-expanded', String(open))
  })

  window.addEventListener('hashchange', syncActiveState)
  renderNavigation(activeProfile)
  syncActiveState()

  return {
    getProfile: () => activeProfile,
    setProfile: (profile) => {
      const normalizedProfile = setCustomerProfile(profile)
      renderNavigation(normalizedProfile)
      onProfileChange?.(normalizedProfile)
      return normalizedProfile
    },
  }
}
