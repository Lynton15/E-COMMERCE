import { PRODUCTS } from '../data/products/index.js'

export const STORAGE_KEYS = Object.freeze({
  apiBaseUrl: 'e-commerce-api-base-url',
  cart: 'e-commerce-cart',
  wishlist: 'e-commerce-wishlist',
  orders: 'e-commerce-orders',
  savedForLater: 'e-commerce-saved-for-later',
  recentSearches: 'e-commerce-recent-searches',
  user: 'e-commerce-user',
  authUsers: 'e-commerce-auth-users',
  authSession: 'e-commerce-auth-session',
  uiConfig: 'e-commerce-ui-config',
})

export const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

export const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    if (!value) return fallback
    return JSON.parse(value)
  } catch (error) {
    console.warn(`Ignoring invalid saved data for ${key}`, error)
    return fallback
  }
}

export const writeStorage = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value))

export const getApiBaseUrl = () =>
  localStorage.getItem(STORAGE_KEYS.apiBaseUrl)?.replace(/\/$/, '') ||
  import.meta.env?.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  ''

export const setApiBaseUrl = (value) => {
  const normalizedValue = String(value || '').trim().replace(/\/$/, '')
  if (normalizedValue) {
    localStorage.setItem(STORAGE_KEYS.apiBaseUrl, normalizedValue)
  } else {
    localStorage.removeItem(STORAGE_KEYS.apiBaseUrl)
  }
  return normalizedValue
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers } = {},
  fallback,
) {
  const baseUrl = getApiBaseUrl()
  if (!baseUrl) {
    if (typeof fallback !== 'function') {
      throw new Error(`No API base URL configured for ${path}`)
    }
    return fallback()
  }

  let response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    throw new Error(`API request failed for ${path}`, { cause: error })
  }

  if (!response.ok) {
    throw new Error(`API request failed for ${path}: ${response.status}`)
  }

  if (response.status === 204) return null
  return response.json()
}

const filterLocalProducts = ({
  query = '',
  category = '',
  maxPrice = '',
  brand = '',
  rating = '',
  size = '',
  color = '',
  discount = '',
  availability = '',
  sort = '',
  audience = 'neutral',
} = {}) => {
  const normalizedQuery = query.trim().toLowerCase()
  const normalizedCategory = category.trim().toLowerCase()

  const filtered = PRODUCTS.filter((product) => {
    const productAudience = product.audience || 'unisex'
    const matchesAudience =
      productAudience === 'unisex' ||
      (audience === 'female' && productAudience === 'female') ||
      (audience === 'male' && productAudience === 'male') ||
      (audience === 'neutral' && productAudience === 'unisex')
    const matchesQuery =
      !normalizedQuery ||
      `${product.name} ${product.category}`
        .toLowerCase()
        .includes(normalizedQuery)
    const matchesCategory =
      !normalizedCategory ||
      product.category.toLowerCase() === normalizedCategory
    const matchesPrice =
      !maxPrice || product.price <= Number(maxPrice)
    const matchesBrand =
      !brand ||
      (product.brand || product.category)
        .toLowerCase()
        .includes(brand.toLowerCase())
    const matchesRating =
      !rating || (product.rating || 4) >= Number(rating)
    const matchesSize =
      !size ||
      (product.size || 'Standard').toLowerCase().includes(size.toLowerCase())
    const matchesColor =
      !color ||
      (product.color || 'Original').toLowerCase().includes(color.toLowerCase())
    const matchesDiscount =
      !discount ||
      (product.previousPrice
        ? Math.round(
            ((product.previousPrice - product.price) /
              product.previousPrice) *
              100,
          )
        : 0) >= Number(discount)
    const matchesAvailability =
      !availability ||
      availability !== 'in-stock' ||
      product.available !== false

    return (
      matchesAudience &&
      matchesQuery &&
      matchesCategory &&
      matchesPrice &&
      matchesBrand &&
      matchesRating &&
      matchesSize &&
      matchesColor &&
      matchesDiscount &&
      matchesAvailability
    )
  })

  if (sort === 'price-low') {
    return filtered.sort((left, right) => left.price - right.price)
  }
  if (sort === 'price-high') {
    return filtered.sort((left, right) => right.price - left.price)
  }
  if (sort === 'rating') {
    return filtered.sort((left, right) => right.rating - left.rating)
  }
  if (sort === 'discount') {
    const discount = (product) =>
      product.previousPrice
        ? (product.previousPrice - product.price) / product.previousPrice
        : 0
    return filtered.sort((left, right) => discount(right) - discount(left))
  }
  return filtered
}

export function fetchProducts(options = {}) {
  return apiRequest(
    `/products?${new URLSearchParams(options).toString()}`,
    {},
    () => filterLocalProducts(options),
  )
}

export function fetchProduct(productId, audience = 'neutral') {
  return apiRequest(`/products/${productId}?audience=${audience}`, {}, () => {
    const product = PRODUCTS.find(
      (item) => String(item.id) === String(productId),
    )
    if (!product) throw new Error(`Product ${productId} was not found`)
    const productAudience = product.audience || 'unisex'
    if (
      productAudience !== 'unisex' &&
      productAudience !== audience
    ) throw new Error(`Product ${productId} is not available in this experience`)
    return product
  })
}

export function createOrderApi(order) {
  return apiRequest('/orders', { method: 'POST', body: order }, () => ({
    ...order,
    id: `ORD-${Date.now()}`,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  }))
}

export function fetchOrdersApi() {
  return apiRequest('/orders', {}, () => readStorage(STORAGE_KEYS.orders, []))
}

export function updateUserApi(user) {
  return apiRequest('/users/me', { method: 'PUT', body: user }, () => user)
}
