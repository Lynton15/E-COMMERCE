import {
  renderCheckoutForm,
  setupCheckoutForm,
} from '../../components/checkout/index.js'
import {
  renderEmptyState,
  renderPageHeader,
} from '../../components/common/index.js'
import { getExperienceProfile } from '../../config/personalization/index.js'
import { formatCurrency } from '../../utils/index.js'

export function setupCheckoutPage(
  container,
  { store, userStore, profile = 'default', onOrderPlaced } = {},
) {
  const { cart } = store.getState()
  const user = userStore.getUser()
  const returningUser =
    getExperienceProfile(profile).checkoutFlow === 'returning'
  let step = 0
  let editAddress = false
  let details = { ...user }
  if (!cart.length) {
    container.innerHTML = renderEmptyState(
      'Nothing to checkout',
      'Your cart is empty.',
      { href: '#products', label: 'Browse products' },
    )
    return
  }

  const steps = returningUser
    ? ['Cart', 'Confirm address', 'Payment', 'Review', 'Confirmation']
    : ['Cart', 'Address', 'Delivery', 'Payment', 'Review', 'Confirmation']

  const render = () => {
    container.innerHTML = `
      ${renderPageHeader('Checkout', returningUser ? 'Confirm your saved details and pay.' : 'Complete your delivery and payment details.')}
      <ol class="checkout-steps">${steps.map((label, index) => `<li${index === step + 1 ? ' aria-current="step"' : ''}>${label}</li>`).join('')}</ol>
      <div class="checkout-layout">
        ${renderCheckoutForm(details, returningUser, step, editAddress)}
        <aside class="cart-summary">
          <h2>Order total</h2>
          <p><span>Items</span><strong>${store.getCartCount()}</strong></p>
          <p><span>Total</span><strong>${formatCurrency(store.getCartTotal())}</strong></p>
          <p class="demo-payment">Payment is a demonstration only.</p>
        </aside>
      </div>
    `

    container.querySelector('[data-edit-address]')?.addEventListener(
      'click',
      () => {
        editAddress = true
        render()
      },
    )

    setupCheckoutForm(container, async (formDetails) => {
      details = { ...details, ...formDetails }
      const finalStep = returningUser ? 2 : 3
      if (step < finalStep) {
        step += 1
        editAddress = false
        render()
        return
      }
      await userStore.updateUser(details)
      const order = await store.placeOrder(details)
      onOrderPlaced?.(order)
    })
  }

  render()
}
