import { escapeHtml } from '../../utils/index.js'
import { CTA_CONFIG } from '../../config/ctas/index.js'

export { CTA_CONFIG }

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
