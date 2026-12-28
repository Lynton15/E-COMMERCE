import { escapeHtml } from '../../utils/index.js'

export const renderCheckoutForm = (
  user = {},
  returning = false,
  step = 0,
  editAddress = false,
) => `
  <form class="checkout-form">
    ${returning && step === 0 && !editAddress ? `
      <div class="checkout-confirm-address">
        <h2>Confirm delivery address</h2>
        <p>${escapeHtml(user.address || 'Add your delivery address')}</p>
        <p>${escapeHtml(user.city || '')} ${escapeHtml(user.postalCode || '')}</p>
        <button type="button" class="secondary-button" data-edit-address>Edit address</button>
      </div>
    ` : returning && step === 0 && editAddress || !returning && step === 0 ? `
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
    ` : ''}
    ${!returning && step === 1 ? `
      <fieldset>
        <legend>Delivery option</legend>
        <label><input type="radio" name="delivery" value="Standard" checked /> Standard delivery — free, 3–5 days</label>
        <label><input type="radio" name="delivery" value="Express" /> Express delivery — ₹99, 1–2 days</label>
      </fieldset>
    ` : ''}
    ${step === (returning ? 1 : 2) ? `
      <label>
      <span>Payment method</span>
      <select name="paymentMethod">
        <option value="Cash on delivery">Cash on delivery</option>
        <option value="Card on delivery">Card on delivery</option>
      </select>
    </label>
      <p class="demo-payment">Demo checkout: no real payment is processed.</p>
    ` : ''}
    ${step === (returning ? 2 : 3) ? `
      <div class="checkout-review">
        <h2>Review order</h2>
        <p><strong>Deliver to:</strong> ${escapeHtml(user.address || 'Address not added')}</p>
        <p><strong>Delivery:</strong> ${escapeHtml(user.delivery || 'Standard')}</p>
        <p><strong>Payment:</strong> ${escapeHtml(user.paymentMethod || 'Cash on delivery')}</p>
      </div>
    ` : ''}
    <button class="primary-button" type="submit">${step === (returning ? 2 : 3) ? 'Place demo order' : 'Continue'}</button>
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
      submitButton.textContent = 'Try again'
      const status = form.querySelector('[role="alert"]') || document.createElement('p')
      status.setAttribute('role', 'alert')
      status.className = 'form-status'
      status.textContent = error.message
      form.append(status)
    }
  })
}
