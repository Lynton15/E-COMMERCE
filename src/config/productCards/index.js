export const PRODUCT_CARD_VARIANTS = Object.freeze({
  default: {
    label: 'Featured',
    ctaType: 'add-to-cart',
    actionType: 'add',
  },
  deal: {
    label: 'Deal',
    ctaType: 'grab-deal',
    actionType: 'add',
    priority: 'primary',
  },
  premium: {
    label: 'Premium',
    ctaType: 'complete-look',
    actionType: 'details',
    priority: 'secondary',
  },
  recommended: {
    label: 'Recommended',
    ctaType: 'add-to-cart',
    actionType: 'add',
  },
  'recently-viewed': {
    label: 'Recently viewed',
    ctaType: 'view-similar',
    actionType: 'details',
    priority: 'secondary',
  },
  reorder: {
    label: 'Reorder',
    ctaType: 'reorder',
    actionType: 'add',
  },
  wishlist: {
    label: 'Wishlist offer',
    ctaType: 'add-to-cart',
    actionType: 'add',
  },
})
