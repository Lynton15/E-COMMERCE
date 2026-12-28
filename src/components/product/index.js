import { renderCTA } from '../common/index.js'
import heroImage from '../../assets/hero.png'

export const PRODUCT_CARD_VARIANTS = Object.freeze({
  default: { label: 'Featured', ctaType: 'add-to-cart', actionType: 'add' },
  deal: { label: 'Deal', ctaType: 'grab-deal', actionType: 'add', priority: 'primary' },
  premium: { label: 'Premium', ctaType: 'complete-look', actionType: 'details', priority: 'secondary' },
  recommended: { label: 'Recommended', ctaType: 'add-to-cart', actionType: 'add' },
  'recently-viewed': { label: 'Recently viewed', ctaType: 'view-similar', actionType: 'details', priority: 'secondary' },
  reorder: { label: 'Reorder', ctaType: 'reorder', actionType: 'add' },
  wishlist: { label: 'Wishlist offer', ctaType: 'add-to-cart', actionType: 'add' },
})
const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const PRODUCT_IMAGES = Object.freeze({
  1: 'https://picsum.photos/id/1/640/420',
  2: 'https://picsum.photos/id/2/640/420',
  3: 'https://picsum.photos/id/3/640/420',
  4: 'https://picsum.photos/id/4/640/420',
  5: 'https://picsum.photos/id/5/640/420',
  6: 'https://picsum.photos/id/6/640/420',
  7: 'https://picsum.photos/id/7/640/420',
  8: 'https://picsum.photos/id/8/640/420',
  9: 'https://picsum.photos/id/9/640/420',
  10: 'https://picsum.photos/id/10/640/420',
  11: 'https://picsum.photos/id/11/640/420',
  12: 'https://picsum.photos/id/12/640/420',
})

export const getProductImage = (product) =>
  PRODUCT_IMAGES[product.id] || heroImage

export function renderProductCard(
  product,
  variant = 'default',
) {
  const config =
    PRODUCT_CARD_VARIANTS[variant] || PRODUCT_CARD_VARIANTS.default
  const savings =
    product.previousPrice && product.previousPrice > product.price
      ? product.previousPrice - product.price
      : 0
  const discount =
    savings > 0
      ? Math.round((savings / product.previousPrice) * 100)
      : 0
  const image = getProductImage(product)

  return `
    <article class="product-card product-card--${variant}" data-product-id="${product.id}">
      <div class="product-card__image">
        <img src="${image}" alt="${escapeHtml(product.name)}" width="640" height="420" loading="lazy" onerror="this.onerror=null;this.src='${heroImage}'" />
        <span>${config.label}</span>
      </div>
      <div class="product-card__content">
        <p class="product-card__category">${escapeHtml(product.category)}</p>
        <h3>${escapeHtml(product.name)}</h3>
        <p class="product-card__price">${formatPrice(product.price)}</p>
        ${product.previousPrice ? `<s>${formatPrice(product.previousPrice)}</s>` : ''}
        ${
          variant === 'deal' && savings > 0
            ? `<p class="product-card__savings">Save ${formatPrice(savings)} (${discount}% off)</p>`
            : ''
        }
        <div class="product-card__actions">
          ${renderCTA({
            type: config.ctaType,
            priority: config.priority,
            dataAttributes: {
              'data-product-action': config.actionType,
            },
            ariaLabel: `${config.label}: ${product.name}`,
          })}
          ${renderCTA({
            type: 'add-to-wishlist',
            dataAttributes: {
              'data-product-action': 'wishlist',
            },
            ariaLabel: `Save ${product.name} to wishlist`,
          })}
          <a href="#product/${product.id}">View details</a>
        </div>
      </div>
    </article>
  `
}
