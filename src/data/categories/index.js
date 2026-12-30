export const CATEGORIES = Object.freeze([
  'Audio',
  'Fashion',
  'Kitchen',
  'Travel',
  'Wearables',
  'Home',
  'Entertainment',
  'Accessories',
  'Dresses',
  'Tops',
  'Jeans',
  'Skirts',
  'Ethnic Wear',
  'Footwear',
  'Handbags',
  'Makeup',
  'Skincare',
  'Beauty Accessories',
  'Fashion Accessories',
])

export const PROFILE_CATEGORY_ORDER = Object.freeze({
  default: CATEGORIES,
  'deal-hunter': ['Fashion', 'Audio', 'Home', 'Kitchen', 'Travel', 'Wearables', 'Entertainment', 'Accessories'],
  premium: ['Fashion', 'Entertainment', 'Kitchen', 'Home', 'Audio', 'Wearables', 'Travel', 'Accessories'],
  'frequent-shopper': ['Kitchen', 'Home', 'Audio', 'Wearables', 'Fashion', 'Travel', 'Entertainment', 'Accessories'],
  explorer: ['Entertainment', 'Travel', 'Wearables', 'Fashion', 'Audio', 'Kitchen', 'Home', 'Accessories'],
  accessibility: ['Home', 'Kitchen', 'Audio', 'Fashion', 'Travel', 'Wearables', 'Entertainment', 'Accessories'],
})

export const getCategoriesForProfile = (profile) =>
  PROFILE_CATEGORY_ORDER[profile] || CATEGORIES
