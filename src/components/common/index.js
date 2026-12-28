import { escapeHtml } from '../../utils/index.js'

export const CTA_CONFIG = Object.freeze({
  'add-to-cart': { label: 'Add to Cart', priority: 'primary', size: 'medium', style: 'solid' },
  'buy-now': { label: 'Buy Now', priority: 'primary', size: 'large', style: 'solid' },
  'grab-deal': { label: 'Grab Deal', priority: 'primary', size: 'large', style: 'solid' },
  explore: { label: 'Explore', priority: 'primary', size: 'medium', style: 'solid' },
  reorder: { label: 'Reorder', priority: 'primary', size: 'medium', style: 'solid' },
  'view-similar': { label: 'View Similar', priority: 'secondary', size: 'medium', style: 'outline' },
  'complete-look': { label: 'Complete the Look', priority: 'secondary', size: 'medium', style: 'outline' },
  'add-to-wishlist': { label: 'Add to Wishlist', priority: 'quiet', size: 'small', style: 'text' },
})

export const renderCTA = ({
  type = 'add-to-cart',
  label,
  href,
  priority,
  size,
  style,
  className = '',
  ariaLabel,
  dataAttributes = {},
} = {}) => {
  const config = CTA_CONFIG[type] || CTA_CONFIG['add-to-cart']
  const resolvedLabel = label || config.label
  const resolvedPriority = priority || config.priority
  const resolvedSize = size || config.size
  const resolvedStyle = style || config.style
  const attributes = Object.entries(dataAttributes)
    .filter(([name]) => name.startsWith('data-'))
    .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
    .join(' ')
  const classes = [
    'cta',
    `cta--${resolvedPriority}`,
    `cta--${resolvedSize}`,
    `cta--${resolvedStyle}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const commonAttributes = `class="${classes}" ${attributes} aria-label="${escapeHtml(ariaLabel || resolvedLabel)}"`

  return href
    ? `<a ${commonAttributes} href="${escapeHtml(href)}">${escapeHtml(resolvedLabel)}</a>`
    : `<button ${commonAttributes} type="button">${escapeHtml(resolvedLabel)}</button>`
}

export const renderPageHeader = (title, description) => `
  <header class="page-header">
    <p class="page-header__eyebrow">E-Commerce</p>
    <h1>${escapeHtml(title)}</h1>
    ${description ? `<p>${escapeHtml(description)}</p>` : ''}
  </header>
`

export const renderEmptyState = (title, description, action) => `
  <section class="empty-state">
    <h2>${escapeHtml(title)}</h2>
    <p>${escapeHtml(description)}</p>
    ${action ? `<a class="primary-button" href="${action.href}">${escapeHtml(action.label)}</a>` : ''}
  </section>
`

export const renderErrorState = (message) => `
  <section class="empty-state empty-state--error" role="alert">
    <h2>Something went wrong</h2>
    <p>${escapeHtml(message)}</p>
  </section>
`

export const renderLoadingState = (message = 'Loading...') => `
  <section class="loading-state loading-state--skeleton" aria-live="polite" aria-label="${escapeHtml(message)}">
    <div class="skeleton skeleton--title"></div>
    <div class="skeleton-grid"><div class="skeleton skeleton--card"></div><div class="skeleton skeleton--card"></div><div class="skeleton skeleton--card"></div></div>
  </section>
`
