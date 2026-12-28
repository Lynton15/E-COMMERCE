import { renderEmptyState, renderPageHeader } from '../../components/common/index.js'
import { escapeHtml, formatCurrency } from '../../utils/index.js'

export function setupOrdersPage(container, { store } = {}) {
  const { orders } = store.getState()
  container.innerHTML = `
    ${renderPageHeader('Your orders', 'Track the orders placed from this device.')}
    ${
      orders.length
        ? `<div class="orders-list">${orders
            .map(
              (order) => `
                <article class="order-card">
                  <div>
                    <p>${escapeHtml(order.id)}</p>
                    <h2>${escapeHtml(order.status)}</h2>
                    <p>${new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <strong>${formatCurrency(order.total)}</strong>
                  <p>${order.items.length} item${order.items.length === 1 ? '' : 's'}</p>
                </article>
              `,
            )
            .join('')}</div>`
        : renderEmptyState('No orders yet', 'Your completed orders will appear here.', { href: '#products', label: 'Start shopping' })
    }
  `
}
