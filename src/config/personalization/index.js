import { getCategoriesForProfile } from '../../data/categories/index.js'
import { getHomepageConfig } from '../homepage/index.js'
import { PROFILE_NAVIGATION } from '../navigation/index.js'
import { PROFILE_THEMES } from '../themes/index.js'

export const EXPERIENCE_PROFILES = Object.freeze({
  default: {
    label: 'New User',
    theme: PROFILE_THEMES.default,
    navigation: PROFILE_NAVIGATION.default,
    homepage: getHomepageConfig('default'),
    categories: getCategoriesForProfile('default'),
    cardVariant: 'recommended',
    ctaVariant: 'add-to-cart',
    layout: 'comfortable',
    checkoutFlow: 'new',
    dashboard: ['Complete Profile', 'Explore Categories', 'Discover Products'],
  },
  'deal-hunter': {
    label: 'Deal Hunter',
    theme: PROFILE_THEMES['deal-hunter'],
    navigation: PROFILE_NAVIGATION['deal-hunter'],
    homepage: getHomepageConfig('deal-hunter'),
    categories: getCategoriesForProfile('deal-hunter'),
    cardVariant: 'deal',
    ctaVariant: 'grab-deal',
    layout: 'compact',
    checkoutFlow: 'new',
    dashboard: ['Deals', 'Wishlist', 'Rewards', 'Recommendations'],
  },
  premium: {
    label: 'Premium Shopper',
    theme: PROFILE_THEMES.premium,
    navigation: PROFILE_NAVIGATION.premium,
    homepage: getHomepageConfig('premium'),
    categories: getCategoriesForProfile('premium'),
    cardVariant: 'premium',
    ctaVariant: 'complete-look',
    layout: 'spacious',
    checkoutFlow: 'returning',
    dashboard: ['Membership', 'Exclusive Products', 'Early Access', 'Rewards', 'Orders'],
  },
  'frequent-shopper': {
    label: 'Frequent Shopper',
    theme: PROFILE_THEMES['frequent-shopper'],
    navigation: PROFILE_NAVIGATION['frequent-shopper'],
    homepage: getHomepageConfig('frequent-shopper'),
    categories: getCategoriesForProfile('frequent-shopper'),
    cardVariant: 'reorder',
    ctaVariant: 'reorder',
    layout: 'compact',
    checkoutFlow: 'returning',
    dashboard: ['Orders', 'Reorder', 'Wishlist', 'Rewards', 'Recommendations'],
  },
  explorer: {
    label: 'Explorer',
    theme: PROFILE_THEMES.explorer,
    navigation: PROFILE_NAVIGATION.explorer,
    homepage: getHomepageConfig('explorer'),
    categories: getCategoriesForProfile('explorer'),
    cardVariant: 'recommended',
    ctaVariant: 'explore',
    layout: 'comfortable',
    checkoutFlow: 'new',
    dashboard: ['Explore Categories', 'Discover Products', 'Trending', 'New Arrivals'],
  },
  accessibility: {
    label: 'Accessibility Focused',
    theme: PROFILE_THEMES.accessibility,
    navigation: PROFILE_NAVIGATION.accessibility,
    homepage: getHomepageConfig('accessibility'),
    categories: getCategoriesForProfile('accessibility'),
    cardVariant: 'recommended',
    ctaVariant: 'add-to-cart',
    layout: 'spacious',
    checkoutFlow: 'new',
    dashboard: ['Complete Profile', 'Explore Categories', 'Discover Products'],
  },
})

export const EXPERIENCE_PROFILE_NAMES = Object.freeze(
  Object.keys(EXPERIENCE_PROFILES),
)

export const getExperienceProfile = (profile) =>
  EXPERIENCE_PROFILES[profile] || EXPERIENCE_PROFILES.default
