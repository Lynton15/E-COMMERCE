import { renderCTA } from '../common/index.js'

const HERO_VARIANTS = Object.freeze({
  deal: {
    eyebrow: 'Today’s biggest deal',
    title: 'Save more on the products you love',
    description: 'Limited-time discounts, flash offers, and deal alerts.',
    cta: 'Grab Deal',
    ctaType: 'grab-deal',
    href: '#flash-sale',
    discount: 'Up to 45% off',
    countdown: '02:14:36',
  },
  premium: {
    eyebrow: 'The premium edit',
    title: 'An elevated collection for refined living',
    description: 'Editorial selections from trusted brands and considered makers.',
    cta: 'Explore Collection',
    ctaType: 'explore',
    href: '#personalized-collection',
    collection: 'The Autumn Collection',
  },
  new: {
    eyebrow: 'Welcome to your shop',
    title: 'Discover products selected around you',
    description: 'Tell us what you enjoy and we’ll make the homepage more personal.',
    cta: 'Explore',
    ctaType: 'explore',
    href: '#products',
  },
})

export function renderHero(variant = 'new', imageUrl, overrides = {}) {
  const config = {
    ...(HERO_VARIANTS[variant] || HERO_VARIANTS.new),
    ...overrides,
  }
  const image = imageUrl || '/hero.png'
  const meta = config.discount
    ? `<div class="hero__offer"><strong>${config.discount}</strong><span>Ends in <time data-countdown>${config.countdown}</time></span></div>`
    : config.collection
      ? `<p class="hero__collection">${config.collection}</p>`
      : ''

  return `
    <section class="experience-hero experience-hero--${variant}" aria-labelledby="experience-hero-title">
      <div class="experience-hero__content">
        <p class="experience-hero__eyebrow">${config.eyebrow}</p>
        <h1 id="experience-hero-title">${config.title}</h1>
        <p class="experience-hero__description">${config.description}</p>
        ${meta}
        ${renderCTA({
          type: config.ctaType,
          label: config.cta,
          href: config.href,
          className: 'experience-hero__cta',
        })}
      </div>
      <div class="experience-hero__media">
        <img src="${image}" alt="Featured shopping collection" width="900" height="600" />
      </div>
    </section>
  `
}

export function startHeroCountdown(container) {
  const countdown = container.querySelector('[data-countdown]')
  if (!countdown) return

  let seconds = 2 * 60 * 60 + 14 * 60 + 36
  const timer = window.setInterval(() => {
    seconds = Math.max(0, seconds - 1)
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60
    countdown.textContent = [hours, minutes, remainingSeconds]
      .map((value) => String(value).padStart(2, '0'))
      .join(':')
    if (seconds === 0) window.clearInterval(timer)
  }, 1000)

  return timer
}
