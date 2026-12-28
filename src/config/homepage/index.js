export const HOMEPAGE_SECTIONS = Object.freeze({
  hero: 'hero',
  quickCategories: 'quick-categories',
  continueShopping: 'continue-shopping',
  recommendedProducts: 'recommended-products',
  trendingProducts: 'trending-products',
  flashSale: 'flash-sale',
  wishlistOffers: 'wishlist-offers',
  recentlyViewed: 'recently-viewed',
  newArrivals: 'new-arrivals',
  favoriteBrands: 'favorite-brands',
  personalizedCollection: 'personalized-collection',
  frequentlyBoughtTogether: 'frequently-bought-together',
  seasonalCollection: 'seasonal-collection',
  quickActions: 'quick-actions',
})

export const PROFILE_HOMEPAGES = Object.freeze({
  default: {
    hero: 'new',
    heroOverrides: {
      eyebrow: 'Welcome to your shop',
      title: 'Discover products selected around you',
      description: 'Tell us what you enjoy and we’ll make the homepage more personal.',
      cta: 'Explore',
      ctaType: 'explore',
      href: '#products',
    },
    sections: ['hero', 'quick-actions', 'quick-categories', 'recommended-products', 'new-arrivals', 'trending-products'],
    quickActions: [
      { label: 'Shop', href: '#recommended-products' },
      { label: 'Categories', href: '#quick-categories' },
      { label: 'New Arrivals', href: '#new-arrivals' },
    ],
  },
  'deal-hunter': {
    hero: 'deal',
    heroOverrides: {
      href: '#flash-sale',
    },
    sections: ['hero', 'quick-actions', 'flash-sale', 'quick-categories', 'wishlist-offers', 'recommended-products', 'seasonal-collection'],
    quickActions: [
      { label: 'Grab a Deal', href: '#flash-sale' },
      { label: 'Flash Sale', href: '#flash-sale' },
      { label: 'Wishlist Offers', href: '#wishlist-offers' },
    ],
    sectionTitles: {
      'flash-sale': 'Flash Sale — Save More',
      'wishlist-offers': 'Wishlist Price Drops',
      'recommended-products': 'Best Deal Picks',
    },
  },
  premium: {
    hero: 'premium',
    heroOverrides: {
      href: '#personalized-collection',
    },
    sections: ['hero', 'quick-actions', 'personalized-collection', 'favorite-brands', 'new-arrivals', 'recommended-products', 'seasonal-collection'],
    quickActions: [
      { label: 'Explore Collections', href: '#personalized-collection' },
      { label: 'Shop Brands', href: '#favorite-brands' },
      { label: 'New Arrivals', href: '#new-arrivals' },
    ],
    sectionTitles: {
      'personalized-collection': 'The Premium Edit',
      'favorite-brands': 'Featured Brands',
      'new-arrivals': 'New from Leading Brands',
    },
  },
  'frequent-shopper': {
    hero: 'new',
    heroOverrides: {
      eyebrow: 'Welcome back',
      title: 'Pick up where you left off',
      description: 'Reorder favorites and complete checkout faster.',
      cta: 'Reorder',
      ctaType: 'reorder',
      href: '#frequently-bought-together',
    },
    sections: ['hero', 'quick-actions', 'continue-shopping', 'frequently-bought-together', 'recommended-products', 'recently-viewed', 'quick-categories'],
    quickActions: [
      { label: 'Quick Checkout', href: '#continue-shopping' },
      { label: 'Reorder', href: '#frequently-bought-together' },
      { label: 'Orders', href: '#recently-viewed' },
    ],
    sectionTitles: {
      'continue-shopping': 'Recently Purchased',
      'frequently-bought-together': 'Buy Again',
      'recommended-products': 'Your Favorites',
    },
  },
  explorer: {
    hero: 'new',
    heroOverrides: {
      eyebrow: 'Explore more',
      title: 'Discover what’s trending',
      description: 'Browse fresh arrivals, categories, and new finds.',
      cta: 'Explore',
      ctaType: 'explore',
      href: '#trending-products',
    },
    sections: ['hero', 'quick-actions', 'trending-products', 'quick-categories', 'new-arrivals', 'personalized-collection', 'recently-viewed'],
    quickActions: [
      { label: 'Trending', href: '#trending-products' },
      { label: 'New Arrivals', href: '#new-arrivals' },
      { label: 'Categories', href: '#quick-categories' },
    ],
    sectionTitles: {
      'trending-products': 'Trending Discoveries',
      'new-arrivals': 'Fresh New Arrivals',
      'personalized-collection': 'Explore for You',
    },
  },
  accessibility: {
    hero: 'new',
    heroOverrides: {
      eyebrow: 'Accessible shopping',
      title: 'A simpler way to shop',
      description: 'Large controls, clear choices, and easy navigation.',
      cta: 'Explore',
      ctaType: 'explore',
      href: '#recommended-products',
    },
    sections: ['hero', 'quick-actions', 'quick-categories', 'recommended-products', 'continue-shopping', 'recently-viewed'],
    quickActions: [
      { label: 'Shop', href: '#recommended-products' },
      { label: 'Categories', href: '#quick-categories' },
      { label: 'Profile', href: '#profile' },
    ],
    sectionTitles: {
      'quick-categories': 'Browse Categories',
      'recommended-products': 'Recommended Products',
    },
  },
})

export function getHomepageConfig(profile) {
  return PROFILE_HOMEPAGES[profile] || PROFILE_HOMEPAGES.default
}
