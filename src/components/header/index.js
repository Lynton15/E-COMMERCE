import { CATEGORIES } from '../../data/categories/index.js'
import {
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../../utils/index.js'

export function setupHeader(
  container,
  initialCounts = {},
  onSearch,
) {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('A header container element is required')
  }

  const recentSearches = readStorage(STORAGE_KEYS.recentSearches, [])
  const suggestions = [
    ...recentSearches,
    'Wireless Earbuds',
    'Travel Backpack',
    'Coffee Maker',
    'Trending',
    'New Arrivals',
    'Under ₹999',
  ]
  container.innerHTML = `
    <header class="store-header">
      <a class="store-header__brand" href="#home">
        <span>E-Commerce</span>
        <small>shop</small>
      </a>
      <div class="store-header__delivery">
        <small>Deliver to</small>
        <strong>India</strong>
      </div>
      <form class="store-header__search" role="search">
        <select name="category" aria-label="Search category">
          <option value="">All</option>
          ${CATEGORIES.map(
            (category) =>
              `<option value="${category}">${category}</option>`,
          ).join('')}
        </select>
        <input name="query" type="search" list="search-suggestions" placeholder="Search E-Commerce" aria-label="Search products" />
        <button type="submit" aria-label="Search">Search</button>
        <datalist id="search-suggestions">
          ${suggestions
            .map((suggestion) => `<option value="${suggestion}">`)
            .join('')}
        </datalist>
      </form>
      <nav class="store-header__nav" aria-label="Store">
        <a href="#profile">
          <small>Hello, sign in</small>
          <strong>Account & Lists</strong>
        </a>
        <a href="#orders">
          <small>Returns</small>
          <strong>& Orders</strong>
        </a>
        <a class="store-header__cart" href="#cart">
          <span data-header-cart>0</span>
          <strong>Cart</strong>
        </a>
        <a class="store-header__wishlist" href="#wishlist">
          Wishlist
        </a>
      </nav>
    </header>
  `

  container.querySelector('.store-header__search').addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const query = String(data.get('query') || '').trim()
      if (query) {
        const nextSearches = [
          query,
          ...readStorage(STORAGE_KEYS.recentSearches, []).filter(
            (item) => item !== query,
          ),
        ].slice(0, 5)
        writeStorage(STORAGE_KEYS.recentSearches, nextSearches)
      }
      onSearch?.({
        query,
        category: String(data.get('category') || ''),
      })
    },
  )

  const updateCounts = ({ cartCount = 0, wishlistCount = 0 } = {}) => {
    const cart = container.querySelector('[data-header-cart]')
    cart.textContent = String(cartCount)
  }

  updateCounts(initialCounts)

  return {
    updateCounts,
    setActive(route) {
      container.querySelectorAll('a[href]').forEach((link) => {
        link.toggleAttribute(
          'aria-current',
          link.getAttribute('href') === `#${route}`,
        )
      })
    },
  }
}
