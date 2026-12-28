import { escapeHtml, formatCurrency } from '../../utils/index.js'

export const renderWishlistItem = (product) => `
  <article class="wishlist-item">
    ${product.status ? `<p class="wishlist-status">${escapeHtml(product.status)}</p>` : ''}
    <p class="wishlist-item__category">${escapeHtml(product.category)}</p>
    <h2>${escapeHtml(product.name)}</h2>
    <p>${formatCurrency(product.price)}</p>
    <div class="wishlist-item__actions">
      <button type="button" data-wishlist-add="${product.id}">Add to cart</button>
      <button type="button" data-wishlist-remove="${product.id}">Remove</button>
    </div>
  </article>
`
