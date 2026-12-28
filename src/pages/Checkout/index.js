import {
  renderCheckoutForm,
  setupCheckoutForm,
} from '../../components/checkout/index.js'
import {
  renderEmptyState,
  renderErrorState,
  renderPageHeader,
} from '../../components/common/index.js'
import { formatCurrency } from '../../utils/index.js'

export function setupCheckoutPage(
  container,
  { store, userStore, onOrderPlaced } = {},
) {
  const { cart } = store.getState()
  const user = userStore.getUser()
  const returningUser = Boolean(user.name && user.email)
  if (!cart.length) {
    container.innerHTML = renderEmptyState(
      'Nothing to checkout',
      'Your cart is empty.',
      { href: '#products', label: 'Browse products' },
    )
    return
  }

  container.innerHTML = `
    ${renderPageHeader('Checkout', returningUser ? 'Confirm your saved details and pay.' : 'Complete your delivery and payment details.')}
    <ol class="checkout-steps">${(returningUser ? ['Cart','Confirm address','Payment','Confirmation'] : ['Cart','Address','Delivery','Payment','Review','Confirmation']).map((step) => `<li>${step}</li>`).join('')}</ol>
    <div class="checkout-layout">
      ${renderCheckoutForm(user, returningUser)}
      <aside class="cart-summary">
        <h2>Order total</h2>
        <p><span>Items</span><strong>${store.getCartCount()}</strong></p>
        <p><span>Total</span><strong>${formatCurrency(store.getCartTotal())}</strong></p>
      </aside>
    </div>
  `

  setupCheckoutForm(container, async (details) => {
    try {
      await userStore.updateUser(details)
      const order = await store.placeOrder(details)
      onOrderPlaced?.(order)
    } catch (error) {
      container.insertAdjacentHTML(
        'beforeend',
        renderErrorState(error.message),
      )
      throw error
    }
  })
}
