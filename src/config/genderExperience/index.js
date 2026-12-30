export const GENDER_EXPERIENCES = Object.freeze({
  female: {
    label: 'Women',
    audience: 'female',
    categories: [
      "Women's Fashion", 'Dresses', 'Tops and Shirts', 'Jeans and Bottoms',
      'Skirts', 'Ethnic Wear', 'Footwear', 'Handbags',
      'Beauty and Personal Care', 'Makeup', 'Skincare',
      'Jewellery and Accessories', 'Activewear',
    ],
    navigation: [
      { label: "Women's Fashion", href: '#products?category=Women%27s%20Fashion', icon: 'shop' },
      { label: 'Beauty', href: '#products?category=Makeup', icon: 'wishlist' },
      { label: 'Jewellery', href: '#products?category=Jewellery%20and%20Accessories', icon: 'collections' },
    ],
    recommendedCategories: ['Dresses', 'Tops and Shirts', 'Makeup', 'Skincare', "Women's Fashion"],
    featuredCollections: ['Modern dresses', 'Everyday beauty', 'New season'],
    shortcuts: [
      { label: 'Shop Dresses', href: '#products?category=Dresses' },
      { label: 'Beauty Edit', href: '#products?category=Makeup' },
      { label: 'New Arrivals', href: '#new-arrivals' },
    ],
    heroOverrides: {
      eyebrow: 'Women’s edit',
      title: 'Style, beauty and everyday confidence',
      description: 'A complete collection of fashion, beauty and accessories selected for you.',
      cta: 'Shop the edit',
      ctaType: 'explore',
      href: '#products?category=Women%27s%20Fashion',
    },
    promo: 'Discover the seasonal fashion and beauty edit.',
  },
  male: {
    label: 'Men',
    audience: 'male',
    categories: [
      "Men's Fashion", 'Shirts', 'T-Shirts', 'Trousers and Jeans',
      'Footwear', 'Watches', 'Grooming', 'Accessories', 'Activewear',
      'Electronics and Lifestyle',
    ],
    navigation: [
      { label: "Men's Fashion", href: '#products?category=Men%27s%20Fashion', icon: 'shop' },
      { label: 'Grooming', href: '#products?category=Grooming', icon: 'profile' },
      { label: 'Watches', href: '#products?category=Watches', icon: 'collections' },
    ],
    recommendedCategories: ['Shirts', 'T-Shirts', 'Footwear', 'Watches', "Men's Fashion"],
    featuredCollections: ['Smart casuals', 'Everyday essentials', 'Active movement'],
    shortcuts: [
      { label: 'Shop Shirts', href: '#products?category=Shirts' },
      { label: 'Grooming', href: '#products?category=Grooming' },
      { label: 'New Arrivals', href: '#new-arrivals' },
    ],
    heroOverrides: {
      eyebrow: 'Men’s edit',
      title: 'Modern essentials for every day',
      description: 'Smart casuals, footwear, grooming and lifestyle picks curated for you.',
      cta: 'Shop the edit',
      ctaType: 'explore',
      href: '#products?category=Men%27s%20Fashion',
    },
    promo: 'Build your everyday wardrobe with modern essentials.',
  },
  neutral: {
    label: 'All shoppers',
    audience: 'neutral',
    categories: ['Fashion', 'Audio', 'Kitchen', 'Travel', 'Wearables', 'Home', 'Entertainment', 'Accessories'],
    navigation: [],
    recommendedCategories: ['Fashion', 'Audio', 'Kitchen', 'Home'],
    featuredCollections: ['Popular picks', 'Everyday essentials', 'New arrivals'],
    shortcuts: [
      { label: 'Shop', href: '#products' },
      { label: 'Categories', href: '#products' },
      { label: 'New Arrivals', href: '#new-arrivals' },
    ],
    heroOverrides: {
      eyebrow: 'Welcome to your shop',
      title: 'Discover products selected around you',
      description: 'Browse the complete unisex catalogue and existing shopping experiences.',
      cta: 'Explore',
      ctaType: 'explore',
      href: '#products',
    },
    promo: 'Explore the complete everyday catalogue.',
  },
})

export const normalizeGender = (gender) => {
  const value = String(gender || '').trim().toLowerCase()
  if (value === 'female') return 'female'
  if (value === 'male') return 'male'
  return 'neutral'
}

export const getGenderExperience = (gender) =>
  GENDER_EXPERIENCES[normalizeGender(gender)] || GENDER_EXPERIENCES.neutral
