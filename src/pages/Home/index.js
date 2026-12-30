import heroImage from '../../assets/hero.png'
import { renderCategoryGrid } from '../../components/category/index.js'
import { renderHero, startHeroCountdown } from '../../components/hero/index.js'
import {
  renderProductCard,
} from '../../components/product/index.js'
import { getHomepageConfig } from '../../config/homepage/index.js'
import { getExperienceProfile } from '../../config/personalization/index.js'
import { getGenderExperience } from '../../config/genderExperience/index.js'
import { PRODUCTS } from '../../data/products/index.js'

const SECTION_PRESENTATION = {
  'quick-categories': { title: 'Quick categories' },
  'continue-shopping': { title: 'Continue shopping', variant: 'recently-viewed' },
  'recommended-products': { title: 'Recommended for you', variant: 'recommended' },
  'trending-products': { title: 'Trending now', variant: 'recommended' },
  'flash-sale': { title: 'Flash sale', variant: 'deal' },
  'wishlist-offers': { title: 'Offers from your wishlist', variant: 'wishlist' },
  'recently-viewed': { title: 'Recently viewed', variant: 'recently-viewed' },
  'new-arrivals': { title: 'New arrivals', variant: 'default' },
  'favorite-brands': { title: 'Favorite brands', variant: 'premium' },
  'personalized-collection': { title: 'Your personalized collection', variant: 'premium' },
  'frequently-bought-together': { title: 'Frequently bought together', variant: 'reorder' },
  'seasonal-collection': { title: 'Seasonal collection', variant: 'deal' },
}

const getSectionProducts = (sectionId, genderExperience) => {
  const genderConfig = getGenderExperience(genderExperience)
  const audienceProducts = PRODUCTS.filter((product) =>
    product.audience === 'unisex' ||
    product.audience === genderConfig.audience,
  )
  const priorityCategories = genderConfig.recommendedCategories
  const prioritized = audienceProducts
    .filter((product) => priorityCategories.includes(product.category))
    .slice(0, 3)
  if (prioritized.length >= 3) return prioritized
  return audienceProducts.slice(0, 3)
  const productSets = {
    'continue-shopping': [PRODUCTS[1], PRODUCTS[3], PRODUCTS[6]],
    'recommended-products': [PRODUCTS[0], PRODUCTS[2], PRODUCTS[4]],
    'trending-products': [PRODUCTS[5], PRODUCTS[0], PRODUCTS[9]],
    'flash-sale': [PRODUCTS[11], PRODUCTS[8], PRODUCTS[1]],
    'wishlist-offers': [PRODUCTS[9], PRODUCTS[5], PRODUCTS[3]],
    'recently-viewed': [PRODUCTS[6], PRODUCTS[2], PRODUCTS[10]],
    'new-arrivals': [PRODUCTS[7], PRODUCTS[10], PRODUCTS[8]],
    'favorite-brands': [PRODUCTS[10], PRODUCTS[4], PRODUCTS[7]],
    'personalized-collection': [PRODUCTS[4], PRODUCTS[6], PRODUCTS[9]],
    'frequently-bought-together': [PRODUCTS[3], PRODUCTS[0], PRODUCTS[6]],
    'seasonal-collection': [PRODUCTS[5], PRODUCTS[8], PRODUCTS[1]],
  }
  return productSets[sectionId]?.filter((product) =>
    product?.audience === 'unisex' ||
    product?.audience === genderConfig.audience,
  ) || audienceProducts.slice(0, 3)
}

const renderQuickCategories = (profile, genderExperience) => `
  <section class="home-section quick-categories" aria-labelledby="quick-categories-title">
    <div class="section-heading">
      <h2 id="quick-categories-title">Quick categories</h2>
      <p>Jump directly to the things you browse most.</p>
    </div>
    ${renderCategoryGrid(getGenderExperience(genderExperience).categories, {
      layout: profile === 'explorer' ? 'image-scroll' : 'grid',
      cardSize: profile === 'explorer' ? 'large' : 'medium',
    })}
  </section>
`

const renderQuickActions = (actions) => `
  <section class="quick-actions" aria-label="Personalized shortcuts">
    <div class="quick-actions__list">
      ${actions
        .map(
          (action) =>
            `<a href="${action.href}">${action.label}<span aria-hidden="true">→</span></a>`,
        )
        .join('')}
    </div>
  </section>
`

const renderProductSection = (sectionId, config, profile, genderExperience) => {
  const presentation = SECTION_PRESENTATION[sectionId]
  if (!presentation) return ''
  const products = getSectionProducts(sectionId, genderExperience)

  return `
    <section class="home-section" id="${sectionId}" aria-labelledby="${sectionId}-title">
      <div class="section-heading">
        <h2 id="${sectionId}-title">${config.sectionTitles?.[sectionId] || presentation.title}</h2>
        <p>Personalized to this shopping experience.</p>
      </div>
      <div class="product-grid">
        ${products
          .map((product) =>
            renderProductCard(
              product,
              presentation.variant === 'recommended'
                ? getExperienceProfile(profile).cardVariant
                : presentation.variant,
            ),
          )
          .join('')}
      </div>
    </section>
  `
}

const renderSection = (sectionId, config, profile, genderExperience) => {
  if (sectionId === 'hero') {
    const genderHero = getGenderExperience(genderExperience).heroOverrides
    return renderHero(config.hero, heroImage, {
      ...config.heroOverrides,
      ...genderHero,
    })
  }
  if (sectionId === 'quick-actions') {
    return renderQuickActions(config.quickActions)
  }
  if (sectionId === 'quick-categories') {
    return renderQuickCategories(profile, genderExperience)
  }
  return renderProductSection(sectionId, config, profile, genderExperience)
}

export function setupHome(
  container,
  initialProfile = 'default',
  onBehavior,
  onAction,
  genderExperience = 'neutral',
) {
  if (!(container instanceof HTMLElement)) {
    throw new TypeError('A homepage container element is required')
  }

  let countdownTimer

  container.addEventListener('click', async (event) => {
    const link = event.target.closest('a[href]')
    if (link) {
      onBehavior?.({
        type: 'selection',
        value: `${link.textContent.trim()} ${link.getAttribute('href')}`,
      })
      return
    }

    const card = event.target.closest('[data-product-id]')
    const action = event.target.closest('[data-product-action]')?.dataset
      .productAction
    if (!card || !action) return

    const product = PRODUCTS.find(
      (item) => item.id === Number(card.dataset.productId),
    )
    if (product) {
      const result = await onAction?.(action, product)
      if (action === 'add' && result) {
        card.classList.remove('is-added')
        window.requestAnimationFrame(() => card.classList.add('is-added'))
      }
      if (action === 'wishlist') {
        card.classList.toggle('is-wishlist', Boolean(result))
      }
    }
  })

  const render = (profile) => {
    if (countdownTimer) window.clearInterval(countdownTimer)
    const config = getHomepageConfig(profile)
    container.dataset.profile = profile
    container.innerHTML = config.sections
      .map((sectionId) => renderSection(sectionId, config, profile, genderExperience))
      .join('')
    countdownTimer = startHeroCountdown(container)
  }

  render(initialProfile)

  return {
    render,
    getProfile: () => container.dataset.profile,
  }
}
