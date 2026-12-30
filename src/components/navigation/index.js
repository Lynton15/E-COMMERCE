import {
  EXPERIENCE_PROFILE_NAMES,
  EXPERIENCE_PROFILES,
  getExperienceProfile,
} from '../../config/personalization/index.js'
import { NAVIGATION_ICONS } from '../../config/navigation/index.js'
import { getGenderExperience } from '../../config/genderExperience/index.js'

const PROFILE_STORAGE_KEY = 'e-commerce-customer-profile'
const VISIT_STORAGE_KEY = 'e-commerce-has-visited'
const BEHAVIOR_STORAGE_KEY = 'e-commerce-profile-signals'
const PROFILE_SIGNAL_THRESHOLD = 2

const renderIcon = (name) => `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    ${NAVIGATION_ICONS[name] || NAVIGATION_ICONS.shop}
  </svg>
`

export const CUSTOMER_PROFILES = EXPERIENCE_PROFILES

const normalizeProfile = (profile) =>
  Object.hasOwn(CUSTOMER_PROFILES, profile) ? profile : 'default'

export function getCustomerProfile() {
  let profile
  try {
    profile = localStorage.getItem(PROFILE_STORAGE_KEY)
  } catch (error) {
    console.warn('Customer profile preference could not be read', error)
    return null
  }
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
  let signals
  try {
    const storedSignals = localStorage.getItem(BEHAVIOR_STORAGE_KEY)
    if (!storedSignals) return {}
    signals = JSON.parse(storedSignals)
  } catch (error) {
    console.warn('Customer behavior signals were ignored', error)
    return {}
  }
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
  initialShortcuts = '',
  themeController,
  genderExperience = 'neutral',
) {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('A navigation container element is required')
  }

  let activeProfile = normalizeProfile(
    initialProfile || getCustomerProfile(),
  )
  let activeShortcuts = String(initialShortcuts || '')

  container.classList.add('dynamic-navigation')
  container.setAttribute('aria-busy', 'true')
  container.innerHTML = `
    <div class="experience-switcher">
      <label for="experience-profile-select">Demo experience</label>
      <select id="experience-profile-select">
        ${EXPERIENCE_PROFILE_NAMES.map(
          (profile) =>
            `<option value="${profile}">${getExperienceProfile(profile).label}</option>`,
        ).join('')}
      </select>
    </div>
    <button class="dynamic-navigation__toggle" type="button" aria-expanded="false" aria-controls="customer-navigation-menu">
      ${renderIcon('menu')}<span>Menu</span>
    </button>
    <nav aria-label="Customer navigation">
      <ul id="customer-navigation-menu" class="dynamic-navigation__menu"></ul>
    </nav>
    <nav class="mobile-bottom-navigation" aria-label="Mobile customer navigation"></nav>
    <button class="theme-toggle" type="button" aria-label="Switch light or dark theme" data-theme-toggle>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></svg>
    </button>
  `

  const menu = container.querySelector('.dynamic-navigation__menu')
  const toggle = container.querySelector('.dynamic-navigation__toggle')
  const switcher = container.querySelector('#experience-profile-select')
  const bottomNavigation = container.querySelector('.mobile-bottom-navigation')
  const themeToggle = container.querySelector('[data-theme-toggle]')
  themeToggle.addEventListener('click', (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    themeController?.toggleGlobalTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    })
  })
  menu.innerHTML = Array.from(
    { length: 6 },
    () => '<li><span class="skeleton skeleton--nav"></span></li>',
  ).join('')

  const syncActiveState = () => {
    const currentHash = window.location.hash || '#home'
    container.querySelectorAll('a[href]').forEach((link) => {
      link.toggleAttribute(
        'aria-current',
        link.getAttribute('href') === currentHash,
      )
    })
  }

  const renderNavigation = (profile) => {
    activeProfile = normalizeProfile(profile)
    const profileConfig = getExperienceProfile(activeProfile)

    container.dataset.profile = activeProfile
    switcher.value = activeProfile
    const shortcutNames = activeShortcuts
      .split(',')
      .map((label) => label.trim().toLowerCase())
      .filter(Boolean)
    const orderedNavigation = shortcutNames.length
      ? [
          ...shortcutNames
            .map((label) =>
              profileConfig.navigation.find(
                (item) => item.label.toLowerCase() === label,
              ),
            )
            .filter(Boolean),
          ...profileConfig.navigation.filter(
            (item) =>
              !shortcutNames.includes(item.label.toLowerCase()),
          ),
        ]
      : profileConfig.navigation

    menu.replaceChildren(
      ...orderedNavigation.map((item, index) => {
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
    getGenderExperience(genderExperience).navigation.forEach((itemConfig) => {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = itemConfig.href
      link.innerHTML = `${renderIcon(itemConfig.icon)}<span>${itemConfig.label}</span>`
      item.append(link)
      menu.append(item)
    })
    bottomNavigation.replaceChildren(
      ...orderedNavigation.slice(0, 5).map((item) => {
        const link = document.createElement('a')
        link.href = item.href
        link.innerHTML = `${renderIcon(item.icon)}<span>${item.label}</span>`
        return link
      }),
    )
    getGenderExperience(genderExperience).navigation.slice(0, 2).forEach((itemConfig) => {
      const link = document.createElement('a')
      link.href = itemConfig.href
      link.innerHTML = `${renderIcon(itemConfig.icon)}<span>${itemConfig.label}</span>`
      bottomNavigation.append(link)
    })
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

  switcher.addEventListener('change', () => {
    const normalizedProfile = setCustomerProfile(switcher.value)
    renderNavigation(normalizedProfile)
    onProfileChange?.(normalizedProfile)
  })

  window.addEventListener('hashchange', syncActiveState)
  window.requestAnimationFrame(() => {
    renderNavigation(activeProfile)
    syncActiveState()
    container.removeAttribute('aria-busy')
  })

  return {
    getProfile: () => activeProfile,
    setProfile: (profile) => {
      const normalizedProfile = setCustomerProfile(profile)
      renderNavigation(normalizedProfile)
      onProfileChange?.(normalizedProfile)
      return normalizedProfile
    },
    setShortcuts: (shortcuts) => {
      activeShortcuts = String(shortcuts || '')
      renderNavigation(activeProfile)
    },
  }
}
