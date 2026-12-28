import { renderEmptyState, renderPageHeader } from '../../components/common/index.js'
import { renderWishlistItem } from '../../components/wishlist/index.js'
import { PRODUCTS } from '../../data/products/index.js'

export function setupWishlistPage(container, { store } = {}) {
  let view = 'grid'

  const render = () => {
    const { wishlist } = store.getState()
    container.innerHTML = `
      ${renderPageHeader('Your wishlist', 'Saved products ready when you are.')}
      <div class="wishlist-toolbar" aria-label="Wishlist view">
        <button type="button" data-wishlist-view="grid"${view === 'grid' ? ' aria-pressed="true"' : ''}>Grid view</button>
        <button type="button" data-wishlist-view="list"${view === 'list' ? ' aria-pressed="true"' : ''}>List view</button>
      </div>
      ${
        wishlist.length
          ? `<div class="wishlist-grid wishlist-grid--${view}">${wishlist.map((product, index) => renderWishlistItem({ ...product, status: ['Price Dropped','Back in Stock','Low Stock','Previously Viewed'][index % 4] })).join('')}</div>`
          : renderEmptyState('Your wishlist is empty', 'Save products while browsing.', { href: '#products', label: 'Browse products' })
      }
      <section class="home-section"><div class="section-heading"><h2>Personalized recommendations</h2></div><div class="product-grid">${PRODUCTS.slice(0,3).map((product) => `<article class="wishlist-item"><h2>${product.name}</h2><p>${product.category}</p><a class="primary-button" href="#product/${product.id}">View similar</a></article>`).join('')}</div></section>
    `

    container.onclick = (event) => {
      const selectedView = event.target
        .closest('[data-wishlist-view]')
        ?.dataset.wishlistView
      if (selectedView) {
        view = selectedView
        render()
        return
      }
      const addButton = event.target.closest('[data-wishlist-add]')
      const removeButton = event.target.closest('[data-wishlist-remove]')
      const product = wishlist.find(
        (item) =>
          item.id === Number(addButton?.dataset.wishlistAdd || removeButton?.dataset.wishlistRemove),
      )
      if (!product) return
      if (addButton) store.addToCart(product)
      if (removeButton) {
        store.toggleWishlist(product)
        render()
      }
    }
  }

  render()
}
