import {
  renderCTA,
  renderErrorState,
  renderLoadingState,
  renderPageHeader,
} from '../../components/common/index.js'
import {
  getProductGallery,
  getProductImage,
} from '../../components/product/index.js'
import { renderProductCard } from '../../components/product/index.js'
import { getExperienceProfile } from '../../config/personalization/index.js'
import { PRODUCTS } from '../../data/products/index.js'
import {
  escapeHtml,
  fetchProduct,
  formatCurrency,
} from '../../utils/index.js'

export async function setupProductDetailsPage(
  container,
  {
    productId,
    profile = 'default',
    onAddToCart,
    onWishlist,
    onBuyNow,
    genderExperience = 'neutral',
    isActive = () => true,
  } = {},
) {
  container.innerHTML = renderLoadingState('Loading product...')

  try {
    const product = await fetchProduct(productId, genderExperience)
    if (!isActive()) return
    const experience = getExperienceProfile(profile)
    const gallery = getProductGallery(product)
    const detailQuantity = () =>
      Number(container.querySelector('[name="quantity"]')?.value) || 1
    container.innerHTML = `
      ${renderPageHeader(product.name, product.category)}
      <section class="product-details product-details--${profile}">
        <div class="product-gallery">
          <img class="product-details__image" src="${getProductImage(product)}" alt="${escapeHtml(product.name)}" width="640" height="420" loading="lazy" onerror="this.onerror=null;this.src='${getProductImage(product)}'" />
          <div class="product-gallery__thumbs">${['Front','Detail','In use'].map((label,index) => `<button type="button" data-gallery-index="${index}" data-gallery-image="${gallery[index]}">${label}</button>`).join('')}</div>
        </div>
        <div class="product-details__summary">
          <p class="product-details__category">${escapeHtml(product.category)}</p>
          <h2>${formatCurrency(product.price)}</h2>
          ${product.previousPrice ? `<s>${formatCurrency(product.previousPrice)}</s>` : ''}
          <p class="product-rating">★ ${product.rating || 4.5} · ${product.reviews || 100} reviews</p>
          <p>${escapeHtml(product.description || 'Designed for dependable everyday use.')}</p>
          <div class="product-details__actions">
            ${renderCTA({
              type: experience.ctaVariant,
              dataAttributes: { 'data-details-action': 'add' },
            })}
            ${renderCTA({
              type: 'buy-now',
              dataAttributes: { 'data-details-action': 'buy' },
            })}
            ${renderCTA({
              type: 'add-to-wishlist',
              dataAttributes: { 'data-details-action': 'wishlist' },
            })}
            ${renderCTA({
              type: 'view-similar',
              href: `#products?category=${encodeURIComponent(product.category)}`,
            })}
            ${renderCTA({
              type: 'complete-look',
              href: `#products?category=${encodeURIComponent(product.category)}`,
            })}
          </div>
          <div class="product-variants">
            <label><span>Size</span><select name="size"><option>Standard</option><option>Large</option></select></label>
            <label><span>Color</span><select name="color"><option>Original</option><option>Black</option><option>Ivory</option></select></label>
            <label><span>Quantity</span><input name="quantity" type="number" min="1" max="10" value="1" /></label>
          </div>
          <p class="delivery-note"><strong>Delivery:</strong> Free delivery in 3–5 days. In stock and ready to ship.</p>
        </div>
      </section>
      <section class="product-information">
        <div><h2>Product details</h2><p>Designed for everyday use with a simple, reliable experience.</p></div>
        <div><h2>Specifications</h2><ul><li>Brand: ${escapeHtml(product.category)} Select</li><li>Category: ${escapeHtml(product.category)}</li><li>Warranty: 1 year</li></ul></div>
        <div><h2>Reviews</h2><p>Customers value the quality, usability, and dependable delivery.</p></div>
      </section>
      <section class="home-section"><div class="section-heading"><h2>Related products</h2></div><div class="product-grid">${PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0,3).map((item) => renderProductCard(item, experience.cardVariant)).join('')}</div></section>
      <section class="home-section"><div class="section-heading"><h2>Frequently bought together</h2></div><div class="product-grid">${PRODUCTS.filter((item) => item.id !== product.id).slice(0,3).map((item) => renderProductCard(item,'reorder')).join('')}</div></section>
    `

    container.onclick = (event) => {
      const galleryButton = event.target.closest('[data-gallery-index]')
      if (galleryButton) {
        const image = container.querySelector('.product-details__image')
        image.src = galleryButton.dataset.galleryImage
        image.alt = `${product.name} — ${galleryButton.textContent.trim()}`
        container
          .querySelectorAll('[data-gallery-index]')
          .forEach((button) =>
            button.toggleAttribute(
              'aria-current',
              button === galleryButton,
            ),
          )
        return
      }

      const action = event.target.closest('[data-details-action]')?.dataset
        .detailsAction
      if (action === 'add') {
        onAddToCart?.({ ...product, quantity: detailQuantity() })
      }
      if (action === 'buy') {
        onBuyNow?.({ ...product, quantity: detailQuantity() })
      }
      if (action === 'wishlist') onWishlist?.(product.id)

      const card = event.target.closest('[data-product-id]')
      const cardAction = event.target.closest('[data-product-action]')?.dataset
        .productAction
      if (!card || !cardAction) return
      const relatedProductId = Number(card.dataset.productId)
      if (cardAction === 'add') onAddToCart?.(relatedProductId)
      if (cardAction === 'wishlist') onWishlist?.(relatedProductId)
    }
  } catch (error) {
    if (!isActive()) return
    container.innerHTML = renderErrorState(error.message)
  }
}
