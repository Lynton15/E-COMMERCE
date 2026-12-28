import { escapeHtml, formatCurrency } from '../../utils/index.js'

export const renderCartItem = (item) => `
  <article class="cart-item">
    <div>
      <p class="cart-item__category">${escapeHtml(item.category)}</p>
      <h2>${escapeHtml(item.name)}</h2>
      <p>${formatCurrency(item.price)} each</p>
    </div>
    <div class="cart-item__actions">
      <label>
        <span>Quantity</span>
        <div class="quantity-stepper">
          <button type="button" data-cart-decrease="${item.id}" aria-label="Decrease quantity">−</button>
          <input data-cart-quantity="${item.id}" type="number" min="0" value="${item.quantity}" />
          <button type="button" data-cart-increase="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </label>
      <button type="button" data-cart-remove="${item.id}">Remove</button>
    </div>
  </article>
`

export const renderCartSummary = (total, itemCount) => `
  <aside class="cart-summary">
    <h2>Order summary</h2>
    <p><span>Items</span><strong>${itemCount}</strong></p>
    <p><span>Total</span><strong>${formatCurrency(total)}</strong></p>
    <a class="primary-button" href="#checkout">Continue to checkout</a>
  </aside>
`
