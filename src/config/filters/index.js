export const FILTER_CONFIG = Object.freeze({
  rating: {
    label: 'Rating',
    options: [
      { value: '', label: 'Any rating' },
      { value: '4', label: '4+ stars' },
      { value: '3', label: '3+ stars' },
      { value: '2', label: '2+ stars' },
    ],
  },
  discount: {
    label: 'Discount',
    options: [
      { value: '', label: 'Any discount' },
      { value: '10', label: '10% or more' },
      { value: '25', label: '25% or more' },
    ],
  },
  availability: {
    label: 'Availability',
    options: [
      { value: '', label: 'Any availability' },
      { value: 'in-stock', label: 'In stock' },
    ],
  },
  sort: {
    label: 'Sort by',
    options: [
      { value: '', label: 'Featured' },
      { value: 'price-low', label: 'Price: low to high' },
      { value: 'price-high', label: 'Price: high to low' },
      { value: 'rating', label: 'Highest rated' },
      { value: 'discount', label: 'Best discount' },
    ],
  },
})
