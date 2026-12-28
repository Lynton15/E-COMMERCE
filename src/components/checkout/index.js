import { escapeHtml } from '../../utils/index.js'

export const renderCheckoutForm = (user = {}, returning = false) => `
  <form class="checkout-form">
    ${returning ? `
      <div class="checkout-confirm-address">
        <h2>Confirm delivery address</h2>
        <p>${escapeHtml(user.address || 'Add your delivery address')}</p>
        <p>${escapeHtml(user.city || '')} ${escapeHtml(user.postalCode || '')}</p>
      </div>
    ` : `
    <label>
      <span>Name</span>
      <input name="name" value="${escapeHtml(user.name || '')}" required />
    </label>
    <label>
      <span>Email</span>
      <input name="email" type="email" value="${escapeHtml(user.email || '')}" required />
    </label>
    <label>
      <span>Phone</span>
      <input name="phone" type="tel" value="${escapeHtml(user.phone || '')}" required />
    </label>
    <label>
      <span>Address</span>
      <textarea name="address" required>${escapeHtml(user.address || '')}</textarea>
    </label>
    <div class="checkout-form__row">
      <label>
        <span>City</span>
        <input name="city" value="${escapeHtml(user.city || '')}" required />
      </label>
      <label>
        <span>Postal code</span>
        <input name="postalCode" value="${escapeHtml(user.postalCode || '')}" required />
      </label>
    </div>
    `}
    <label>
      <span>Payment method</span>
      <select name="paymentMethod">
        <option value="Cash on delivery">Cash on delivery</option>
        <option value="Card on delivery">Card on delivery</option>
      </select>
    </label>
    <button class="primary-button" type="submit">${returning ? 'Confirm and pay' : 'Place order'}</button>
  </form>
`

export function setupCheckoutForm(container, onSubmit) {
  const form = container.querySelector('.checkout-form')
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(form))
    const submitButton = form.querySelector('[type="submit"]')
    submitButton.disabled = true
    submitButton.textContent = 'Placing order...'
    try {
      await onSubmit?.(data)
    } catch (error) {
      submitButton.disabled = false
      submitButton.textContent = 'Place order'
      console.error(error)
    }
  })
}
