import { escapeHtml } from '../../utils/index.js'
import { FILTER_CONFIG } from '../../config/filters/index.js'

const renderOptions = (field, currentValue) =>
  FILTER_CONFIG[field].options
    .map(
      ({ value, label }) =>
        `<option value="${value}"${String(currentValue) === value ? ' selected' : ''}>${label}</option>`,
    )
    .join('')

export function setupFilters(
  container,
  {
    categories = [],
    query = '',
    category = '',
    filters = {},
    onChange,
  } = {},
) {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('A filters container element is required')
  }

  container.innerHTML = `
    <button class="filter-drawer-toggle" type="button" aria-expanded="false">Filters</button>
    <div class="filter-summary">
      <strong data-filter-count>0 active filters</strong>
      <div data-filter-chips></div>
    </div>
    <form class="store-filters" role="search">
      <label>
        <span>Search</span>
        <input name="query" type="search" value="${escapeHtml(query)}" placeholder="Search products" />
      </label>
      <label>
        <span>Category</span>
        <select name="category">
          <option value="">All categories</option>
          ${categories
            .map(
              (item) =>
                `<option value="${escapeHtml(item)}"${item === category ? ' selected' : ''}>${escapeHtml(item)}</option>`,
            )
            .join('')}
        </select>
      </label>
      <label><span>Brand</span><input name="brand" value="${escapeHtml(filters.brand || '')}" /></label>
      <label><span>Price up to</span><input name="maxPrice" type="number" min="0" value="${escapeHtml(filters.maxPrice || '')}" /></label>
      <label><span>${FILTER_CONFIG.rating.label}</span><select name="rating">${renderOptions('rating', filters.rating)}</select></label>
      <label><span>Size</span><input name="size" value="${escapeHtml(filters.size || '')}" /></label>
      <label><span>Color</span><input name="color" value="${escapeHtml(filters.color || '')}" /></label>
      <label><span>${FILTER_CONFIG.discount.label}</span><select name="discount">${renderOptions('discount', filters.discount)}</select></label>
      <label><span>${FILTER_CONFIG.availability.label}</span><select name="availability">${renderOptions('availability', filters.availability)}</select></label>
      <label><span>${FILTER_CONFIG.sort.label}</span><select name="sort">${renderOptions('sort', filters.sort)}</select></label>
      <button type="button" data-filter-clear>Clear all</button>
      <button type="submit">Apply filters</button>
    </form>
  `

  const form = container.querySelector('form')
  const filterCount = container.querySelector('[data-filter-count]')
  const filterChips = container.querySelector('[data-filter-chips]')
  const toggle = container.querySelector('.filter-drawer-toggle')
  toggle.addEventListener('click', () => {
    const open = form.classList.toggle('store-filters--open')
    toggle.setAttribute('aria-expanded', String(open))
  })
  container.querySelector('[data-filter-clear]').addEventListener('click', () => {
    form.reset()
    onChange?.({})
  })
  const updateFilterSummary = (values) => {
    const activeValues = Object.entries(values).filter(
      ([key, value]) => key !== 'query' && value,
    )
    filterCount.textContent = `${activeValues.length} active filter${activeValues.length === 1 ? '' : 's'}`
    filterChips.innerHTML = activeValues
      .map(
        ([key, value]) =>
          `<span>${escapeHtml(key)}: ${escapeHtml(value)}</span>`,
      )
      .join('')
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = new FormData(form)
    const values = Object.fromEntries(data)
    updateFilterSummary(values)
    onChange?.(values)
  })

  return {
    getValues: () => ({
      query: form.elements.query.value,
      category: form.elements.category.value,
      brand: form.elements.brand.value,
      maxPrice: form.elements.maxPrice.value,
      rating: form.elements.rating.value,
      size: form.elements.size.value,
      color: form.elements.color.value,
      discount: form.elements.discount.value,
      availability: form.elements.availability.value,
      sort: form.elements.sort.value,
    }),
  }
}
