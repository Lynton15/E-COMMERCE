import { renderCartItem, renderCartSummary } from '../../components/cart/index.js'
import { renderEmptyState, renderPageHeader } from '../../components/common/index.js'
import { PRODUCTS } from '../../data/products/index.js'

export function setupCartPage(container, { store } = {}) {
  let coupon = ''
  let couponStatus = ''

  const render = () => {
    const { cart, savedForLater } = store.getState()
    const itemCount = store.getCartCount()
    const subtotal = store.getCartTotal()
    let discount = 0
    let shipping = subtotal >= 999 ? 0 : 99
    if (coupon === 'SAVE10' && subtotal >= 5000) {
      discount = Math.round(subtotal * 0.1)
    }
    if (coupon === 'WELCOME15' && subtotal >= 1000) {
      discount = Math.round(subtotal * 0.15)
    }
    if (coupon === 'FREESHIP') shipping = 0
    const finalTotal = subtotal + shipping - discount

    container.innerHTML = `
      ${renderPageHeader('Your cart', 'Review quantities before checkout.')}
      ${
        cart.length
          ? `<div class="cart-layout"><div>${cart.map(renderCartItem).join('')}</div><div>${renderCartSummary(finalTotal, itemCount, { subtotal, discount, shipping })}<section class="coupon-box"><label><span>Coupon</span><input name="coupon" value="${coupon}" placeholder="Try SAVE10" /></label><button type="button" data-coupon>Apply coupon</button><p role="status">${couponStatus || 'Try SAVE10, WELCOME15, or FREESHIP.'}</p></section><p class="shipping-progress">${subtotal >= 999 ? 'Free shipping unlocked' : `Add ₹${999 - subtotal} more for free shipping`}</p></div></div>${savedForLater.length ? `<section class="saved-items"><div class="section-heading"><h2>Saved for later</h2></div>${savedForLater.map((item) => `<article class="wishlist-item"><h2>${item.name}</h2><button type="button" data-cart-move="${item.id}">Move to cart</button></article>`).join('')}</section>` : ''}<section class="home-section"><div class="section-heading"><h2>Recommended for your cart</h2></div><div class="product-grid">${PRODUCTS.slice(0,3).map((product) => `<article class="wishlist-item"><h2>${product.name}</h2><p>${product.category}</p><a class="primary-button" href="#product/${product.id}">View product</a></article>`).join('')}</div></section>`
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
      const saveId = Number(event.target.closest('[data-cart-save]')?.dataset.cartSave)
      if (saveId) {
        store.saveForLater(saveId)
        render()
        return
      }
      const moveId = Number(
        event.target.closest('[data-cart-move]')?.dataset.cartMove,
      )
      if (moveId) {
        store.moveSavedToCart(moveId)
        render()
        return
      }
      if (event.target.closest('[data-coupon]')) {
        const enteredCoupon = container
          .querySelector('[name="coupon"]')
          .value.trim()
          .toUpperCase()
        coupon = enteredCoupon
        if (
          enteredCoupon === 'SAVE10' &&
          subtotal >= 5000
        ) {
          couponStatus = 'SAVE10 applied: 10% off.'
        } else if (
          enteredCoupon === 'WELCOME15' &&
          subtotal >= 1000
        ) {
          couponStatus = 'WELCOME15 applied: 15% off.'
        } else if (enteredCoupon === 'FREESHIP') {
          couponStatus = 'FREESHIP applied: free shipping.'
        } else {
          coupon = ''
          couponStatus = 'That coupon is not valid for this cart.'
        }
        render()
      }
    }
  }

  render()
}
