import { renderCategoryGrid } from '../../components/category/index.js'
import { renderLoadingState, renderPageHeader } from '../../components/common/index.js'
import { setupFilters } from '../../components/filters/index.js'
import { renderProductCard } from '../../components/product/index.js'
import { CATEGORIES } from '../../data/categories/index.js'
import { fetchProducts } from '../../utils/index.js'

const renderProducts = (products) => `
  <div class="product-grid">
    ${products
      .map((product) => renderProductCard(product, 'recommended'))
      .join('')}
  </div>
`

const DISCOVERY_PAGES = Object.freeze({
  'trending-products': {
    title: 'Trending products',
    description: 'Popular picks customers are discovering right now.',
    productIds: [6, 1, 10],
  },
  'new-arrivals': {
    title: 'New arrivals',
    description: 'Fresh products added to the storefront.',
    productIds: [8, 11, 9],
  },
  'quick-categories': {
    title: 'Shop by category',
    description: 'Choose a category to see matching products.',
  },
})

export async function setupProductsPage(
  container,
  {
    query = '',
    category = '',
    filters = {},
    onAddToCart,
    onWishlist,
    genderExperience = 'neutral',
    isActive = () => true,
    pageMode,
  } = {},
) {
  const discoveryPage = DISCOVERY_PAGES[pageMode]
  container.innerHTML = `
    ${renderPageHeader(
      discoveryPage?.title || 'Shop products',
      discoveryPage?.description ||
        'Browse the full collection or narrow it by category.',
    )}
    ${
      pageMode === 'quick-categories'
        ? `<section class="discovery-categories">${renderCategoryGrid(CATEGORIES)}</section>`
        : ''
    }
    <div class="products-layout">
      <aside class="products-layout__filters" data-product-filters></aside>
      <div data-product-results>${renderLoadingState('Loading products...')}</div>
    </div>
  `

  setupFilters(container.querySelector('[data-product-filters]'), {
    categories: CATEGORIES,
    query,
    category,
    filters,
    onChange(filters) {
      const params = new URLSearchParams(filters)
      window.location.hash = `products?${params.toString()}`
    },
  })

  container.onclick = (event) => {
    const card = event.target.closest('[data-product-id]')
    if (!card) return
    const productId = Number(card.dataset.productId)
    const action = event.target.closest('[data-product-action]')?.dataset
      .productAction
    if (action === 'add') onAddToCart?.(productId)
    if (action === 'wishlist') onWishlist?.(productId)
  }

  try {
    const availableProducts = await fetchProducts({
      query,
      category,
      ...filters,
      audience: genderExperience,
    })
    if (!isActive()) return
    const products = discoveryPage?.productIds
      ? availableProducts.filter((product) =>
          discoveryPage.productIds.includes(Number(product.id)),
        )
      : availableProducts
    const results = container.querySelector('[data-product-results]')
    results.innerHTML = products.length
      ? renderProducts(products)
      : '<section class="empty-state"><h2>No products found</h2><p>Try another search or category.</p></section>'
  } catch (error) {
    if (!isActive()) return
    container.querySelector('[data-product-results]').innerHTML =
      `<section class="empty-state empty-state--error" role="alert"><h2>Unable to load products</h2><p>${error.message}</p></section>`
  }
}
