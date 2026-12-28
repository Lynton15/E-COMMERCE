import { renderCartItem, renderCartSummary } from '../../components/cart/index.js'
import { renderEmptyState, renderPageHeader } from '../../components/common/index.js'
import { PRODUCTS } from '../../data/products/index.js'

export function setupCartPage(container, { store } = {}) {
  const render = () => {
    const { cart } = store.getState()
    const itemCount = store.getCartCount()
    const total = store.getCartTotal()
    const shipping = total >= 999 ? 0 : 99
    const discount = total >= 5000 ? Math.round(total * 0.1) : 0
    const finalTotal = total + shipping - discount

    container.innerHTML = `
      ${renderPageHeader('Your cart', 'Review quantities before checkout.')}
      ${
        cart.length
          ? `<div class="cart-layout"><div>${cart.map(renderCartItem).join('')}</div><div>${renderCartSummary(finalTotal, itemCount)}<section class="coupon-box"><label><span>Coupon</span><input name="coupon" placeholder="Enter coupon" /></label><button type="button" data-coupon>Apply coupon</button><p>Save 10% on orders over ₹5,000.</p></section><p class="shipping-progress">${total >= 999 ? 'Free shipping unlocked' : `Add ${999 - total} more for free shipping`}</p></div></div><section class="home-section"><div class="section-heading"><h2>Recommended for your cart</h2></div><div class="product-grid">${PRODUCTS.slice(0,3).map((product) => `<article class="wishlist-item"><h2>${product.name}</h2><p>${product.category}</p><a class="primary-button" href="#product/${product.id}">View product</a></article>`).join('')}</div></section>`
          : renderEmptyState('Your cart is empty', 'Add products from the shop to continue.', { href: '#products', label: 'Browse products' })
      }
    `

    container.onchange = (event) => {
      const productId = Number(event.target.dataset.cartQuantity)
      if (productId) {
        store.updateQuantity(productId, event.target.value)
        render()
      }
    }

    container.onclick = (event) => {
      const decreaseId = Number(
        event.target.closest('[data-cart-decrease]')?.dataset.cartDecrease,
      )
      const increaseId = Number(
        event.target.closest('[data-cart-increase]')?.dataset.cartIncrease,
      )
      if (decreaseId || increaseId) {
        const productId = decreaseId || increaseId
        const item = cart.find((cartItem) => cartItem.id === productId)
        const nextQuantity =
          item.quantity + (increaseId ? 1 : -1)
        store.updateQuantity(productId, nextQuantity)
        render()
        return
      }

      const productId = Number(event.target.closest('[data-cart-remove]')?.dataset.cartRemove)
      if (productId) {
        store.removeFromCart(productId)
        render()
      }
      if (event.target.closest('[data-coupon]')) {
        const coupon = container.querySelector('[name="coupon"]').value.trim()
        if (coupon) render()
      }
    }
  }

  render()
}
