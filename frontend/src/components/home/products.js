// Product data. Edit freely: change names, prices, add or remove items.
//
// To use a real photo: put it in public/products/ and set
//   image: '/products/noir-rouge.jpg'
// If `image` is null, a drawn watch is shown using the `art` colours below.
//
// collection: 'men' | 'women' | 'gifts'
// tag:        'New' | 'Bestseller' | 'Sale' | null

export const COLLECTIONS = [
  {
    id: 'men',
    name: "Men's Watches",
    blurb: 'Bold cases, strong presence.',
    ghost: 'MEN',
    image: null,
  },
  {
    id: 'women',
    name: "Women's Watches",
    blurb: 'Refined, light, effortless.',
    ghost: 'WOMEN',
    image: null,
  },
  {
    id: 'gifts',
    name: 'Gift Sets',
    blurb: 'Boxed and ready to give.',
    ghost: 'GIFT',
    image: null,
  },
]

export const PRODUCTS = [
  {
    id: 'noir-rouge',
    name: 'Noir Rouge',
    collection: 'men',
    category: 'Black chronograph',
    price: 24999,
    oldPrice: null,
    tag: 'Bestseller',
    image: null,
    description: 'A bold black chronograph with a fluted bezel and a red-stitched leather strap.',
    art: { case: '#2a2a2e', dial: '#141416', strap: '#121214', accent: '#f2f2f2', stitch: '#d12a38', subdials: 'chrono', label: 'CHRONOGRAPH' },
  },
  {
    id: 'blanc-classique',
    name: 'Blanc Classique',
    collection: 'men',
    category: 'White dial steel',
    price: 19999,
    oldPrice: 22999,
    tag: 'Sale',
    image: null,
    description: 'A clean white dial in polished steel. Easy to wear from the office to the evening.',
    art: { case: '#d6d9de', dial: '#fbfaf7', strap: '#17171a', accent: '#16161a', stitch: '#ffffff', date: true, label: 'AUTOMATIC' },
  },
  {
    id: 'crimson-diver',
    name: 'Crimson Diver',
    collection: 'men',
    category: 'Steel diver 300M',
    price: 29999,
    oldPrice: null,
    tag: 'New',
    image: null,
    description: 'A steel diver with a deep red bezel and a solid link bracelet.',
    art: { case: '#cfd3d9', dial: '#17171a', strap: '#c9cdd3', accent: '#ffffff', bezel: '#a8141f', bracelet: true, date: true, label: 'DIVER' },
  },
  {
    id: 'onyx-steel',
    name: 'Onyx Steel',
    collection: 'men',
    category: 'Black bracelet',
    price: 27499,
    oldPrice: null,
    tag: null,
    image: null,
    description: 'An all-black dial on a brushed steel bracelet. Quiet and confident.',
    art: { case: '#3a3a3f', dial: '#0b0b0c', strap: '#2c2c30', accent: '#e8e8ea', bracelet: true, date: true },
  },
  {
    id: 'perle-mini',
    name: 'Perle Mini',
    collection: 'women',
    category: 'White dial, slim case',
    price: 16999,
    oldPrice: null,
    tag: 'New',
    image: null,
    description: 'A slim white-dial watch sized for smaller wrists. Light and refined.',
    art: { case: '#e3e3e6', dial: '#ffffff', strap: '#f1efe9', accent: '#1a1a1d', stitch: '#c9c6bd' },
  },
  {
    id: 'scarlet-minimal',
    name: 'Scarlet Minimal',
    collection: 'women',
    category: 'Red leather strap',
    price: 17999,
    oldPrice: null,
    tag: 'Bestseller',
    image: null,
    description: 'A minimal white dial paired with a bright red leather strap.',
    art: { case: '#cfd3d9', dial: '#f7f5f0', strap: '#a8141f', accent: '#16161a', stitch: '#ffffff' },
  },
  {
    id: 'eclat-noir',
    name: 'Éclat Noir',
    collection: 'women',
    category: 'Black dial, steel mesh',
    price: 21499,
    oldPrice: 23999,
    tag: 'Sale',
    image: null,
    description: 'A black dial set in polished steel on a fine mesh bracelet.',
    art: { case: '#d8d8dc', dial: '#101012', strap: '#b9bcc2', accent: '#ffffff', bracelet: true },
  },
  {
    id: 'heritage-gift',
    name: 'Heritage Gift Edition',
    collection: 'gifts',
    category: 'Watch + leather box',
    price: 26999,
    oldPrice: null,
    tag: 'New',
    image: null,
    description: 'A classic watch presented in a leather gift box, ready to give.',
    art: { case: '#2a2a2e', dial: '#f7f5f0', strap: '#141416', accent: '#16161a', stitch: '#d12a38', label: 'AUTOMATIC' },
  },
]

export const formatPrice = (n) => `Rs. ${n.toLocaleString('en-PK')}`