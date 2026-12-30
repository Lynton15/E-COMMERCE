import { renderProductCard } from '../../components/product/index.js'
import { PRODUCTS } from '../../data/products/index.js'
import { getGenderExperience } from '../../config/genderExperience/index.js'
import { escapeHtml } from '../../utils/index.js'

const womenProducts = PRODUCTS.filter((product) => product.audience === 'female')
const categories = getGenderExperience('female').categories
const accessoryCategory = categories.find(
  (category) => category === 'Jewellery and Accessories',
)

export function setupWomenPage(container, { onAddToCart, onWishlist, isActive = () => true } = {}) {
  container.innerHTML = `
    <section class="women-hero">
      <p>Women’s edit</p><h1>Style, beauty and everyday confidence</h1>
      <p>A curated collection of fashion, beauty and accessories.</p>
      <a class="primary-button" href="#products?category=Dresses">Shop dresses</a>
    </section>
    <section class="women-section"><div class="section-heading"><h2>Shop categories</h2></div>
      <div class="women-categories">${categories.map((category) => `<a href="#products?category=${encodeURIComponent(category)}">${escapeHtml(category)}</a>`).join('')}</div>
    </section>
    <section class="women-section"><div class="section-heading"><h2>Featured collections</h2><p>Modern silhouettes for every plan.</p></div>
      <div class="product-grid">${womenProducts.slice(0, 4).map((product) => renderProductCard(product, 'premium')).join('')}</div>
    </section>
    <section class="women-section women-beauty"><div class="section-heading"><h2>Beauty and makeup</h2><p>Everyday essentials with polished finishes.</p></div>
      <div class="product-grid">${womenProducts.filter((product) => ['Makeup','Skincare','Beauty and Personal Care'].includes(product.category)).map((product) => renderProductCard(product, 'recommended')).join('')}</div>
    </section>
    <section class="women-section"><div class="section-heading"><h2>Trending now</h2></div>
      <div class="product-grid">${womenProducts.slice(4, 8).map((product) => renderProductCard(product, 'recommended')).join('')}</div>
    </section>
    <section class="women-section"><div class="section-heading"><h2>New arrivals</h2></div>
      <div class="product-grid">${womenProducts.slice(8).map((product) => renderProductCard(product, 'default')).join('')}</div>
    </section>
    <section class="women-promo"><h2>Complete the look</h2><p>Discover accessories, bags and beauty picks alongside your favourite fashion.</p><a class="secondary-button" href="#products?category=${encodeURIComponent(accessoryCategory)}">Explore accessories</a></section>
  `
  container.onclick = async (event) => {
    const card = event.target.closest('[data-product-id]')
    if (!card) return
    const action = event.target.closest('[data-product-action]')?.dataset.productAction
    if (!action || !isActive()) return
    const id = Number(card.dataset.productId)
    if (action === 'add') await onAddToCart?.(id)
    if (action === 'wishlist') await onWishlist?.(id)
  }
}
