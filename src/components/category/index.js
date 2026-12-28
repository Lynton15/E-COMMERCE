import { escapeHtml } from '../../utils/index.js'

const CATEGORY_ICONS = Object.freeze({
  Audio: '<path d="M4 14v-4a8 8 0 0 1 16 0v4M4 14h4v7H4zM16 14h4v7h-4z"/>',
  Fashion: '<path d="m8 4 4-2 4 2 5 3-3 5-3-2v10H9V10l-3 2-3-5 5-3Z"/>',
  Kitchen: '<path d="M5 3v8h5V3M7.5 11v10M15 3v18M15 3c4 2 4 7 0 9"/>',
  Travel: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18"/>',
  Wearables: '<circle cx="12" cy="12" r="6"/><path d="M9 2h6l1 4H8l1-4ZM8 18h8l-1 4H9l-1-4Z"/>',
  Home: '<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6"/>',
  Entertainment: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/>',
  Accessories: '<path d="M5 8h14l-2 13H7L5 8Zm4 0V5a3 3 0 0 1 6 0v3"/>',
})

const CATEGORY_IMAGES = Object.freeze({
  Audio: 'https://picsum.photos/id/1/640/420',
  Fashion: 'https://picsum.photos/id/21/640/420',
  Kitchen: 'https://picsum.photos/id/42/640/420',
  Travel: 'https://picsum.photos/id/64/640/420',
  Wearables: 'https://picsum.photos/id/96/640/420',
  Home: 'https://picsum.photos/id/106/640/420',
  Entertainment: 'https://picsum.photos/id/119/640/420',
  Accessories: 'https://picsum.photos/id/180/640/420',
})

const renderCategoryIcon = (category) => `
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    ${CATEGORY_ICONS[category] || CATEGORY_ICONS.Accessories}
  </svg>
`

export const renderCategoryGrid = (
  categories,
  { layout = 'grid', cardSize = 'medium' } = {},
) => `
  <div class="category-grid category-grid--${layout} category-grid--${cardSize}">
    ${categories
      .map(
        (category) =>
          `<a href="#products?category=${encodeURIComponent(category)}" data-category="${escapeHtml(category)}"><span class="category-grid__image" style="background-image:url('${CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Accessories}')"></span><span class="category-grid__icon">${renderCategoryIcon(category)}</span><span>${escapeHtml(category)}</span><svg class="category-grid__arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M14 7l5 5-5 5"/></svg></a>`,
      )
      .join('')}
  </div>
`
