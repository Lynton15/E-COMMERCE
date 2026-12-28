import { renderPageHeader } from '../../components/common/index.js'
import { CUSTOMER_PROFILES } from '../../components/navigation/index.js'
import { escapeHtml } from '../../utils/index.js'

export function setupProfilePage(
  container,
  { userStore, profile, onUpdate } = {},
) {
  const user = userStore.getUser()
  const dashboardSections = {
    'deal-hunter': ['Deals', 'Wishlist', 'Rewards', 'Recommendations'],
    premium: ['Membership', 'Exclusive Products', 'Early Access', 'Rewards', 'Orders'],
    'frequent-shopper': ['Orders', 'Reorder', 'Wishlist', 'Rewards', 'Recommendations'],
    explorer: ['Explore Categories', 'Discover Products', 'Trending', 'New Arrivals'],
    accessibility: ['Complete Profile', 'Explore Categories', 'Discover Products'],
    default: ['Complete Profile', 'Explore Categories', 'Discover Products'],
  }
  container.innerHTML = `
    ${renderPageHeader('Your account', 'Manage your personal and delivery details.')}
    <div class="profile-layout">
      <section class="profile-summary">
        <h2>Account details</h2>
        <p data-profile-name>${escapeHtml(user.name || 'Name not added')}</p>
        <p data-profile-email>${escapeHtml(user.email || 'Email not added')}</p>
        <p data-profile-phone>${escapeHtml(user.phone || 'Phone not added')}</p>
        <p data-profile-address>${escapeHtml(user.address || 'Address not added')}</p>
        <p><strong>Shopping experience:</strong> ${escapeHtml(CUSTOMER_PROFILES[profile]?.label || 'Default')}</p>
        <button class="secondary-button" type="button" data-profile-edit>Edit account details</button>
      </section>
      <section class="profile-dashboard">
        <h2>Your dashboard</h2>
        <div class="profile-dashboard__grid">
          ${(dashboardSections[profile] || dashboardSections.default)
            .map((item) => `<a href="#products">${escapeHtml(item)}<span aria-hidden="true">→</span></a>`)
            .join('')}
        </div>
      </section>
      <form class="profile-form" hidden>
        <label><span>Name</span><input name="name" value="${escapeHtml(user.name)}" required /></label>
        <label><span>Email</span><input name="email" type="email" value="${escapeHtml(user.email)}" required /></label>
        <label><span>Phone</span><input name="phone" type="tel" value="${escapeHtml(user.phone)}" /></label>
        <label><span>Address</span><textarea name="address">${escapeHtml(user.address)}</textarea></label>
        <div class="checkout-form__row">
          <label><span>City</span><input name="city" value="${escapeHtml(user.city)}" /></label>
          <label><span>Postal code</span><input name="postalCode" value="${escapeHtml(user.postalCode)}" /></label>
        </div>
        <div class="profile-form__actions">
          <button class="primary-button" type="submit">Save account details</button>
          <button class="secondary-button" type="button" data-profile-cancel>Cancel</button>
        </div>
      </form>
    </div>
  `

  const form = container.querySelector('.profile-form')
  const editButton = container.querySelector('[data-profile-edit]')
  const cancelButton = container.querySelector('[data-profile-cancel]')

  editButton.addEventListener('click', () => {
    form.hidden = false
    editButton.hidden = true
    form.elements.name.focus()
  })

  cancelButton.addEventListener('click', () => {
    form.hidden = true
    editButton.hidden = false
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    try {
      const updatedUser = await userStore.updateUser(
        Object.fromEntries(new FormData(event.currentTarget)),
      )
      container.querySelector('[data-profile-name]').textContent =
        updatedUser.name || 'Name not added'
      container.querySelector('[data-profile-email]').textContent =
        updatedUser.email || 'Email not added'
      container.querySelector('[data-profile-phone]').textContent =
        updatedUser.phone || 'Phone not added'
      container.querySelector('[data-profile-address]').textContent =
        updatedUser.address || 'Address not added'
      form.hidden = true
      editButton.hidden = false
      onUpdate?.(updatedUser)
    } catch (error) {
      const status = document.createElement('p')
      status.className = 'form-status'
      status.setAttribute('role', 'alert')
      status.textContent = error.message
      event.currentTarget.append(status)
    }
  })
}
