import { Product, Addon } from './products.interface';

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Signature Ganache',
    description: 'Luxurious Belgian dark chocolate layers topped with smooth velvet ganache.',
    price: 1250,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 120,
    category: 'cakes',
    tag: 'Best Seller',
    isEgglessAvailable: true,
    availableWeights: [0.5, 1, 2],
    availableFlavors: ['Classic Belgian', 'Hazelnut Praline', 'Salted Caramel'],
    serves: '6-8 People',
    prepTime: '4 Hours',
    sweetness: 'Balanced'
  },
  {
    id: 'p2',
    name: 'Sea Salt Cookies',
    description: 'Crispy edges, chewy centers, topped with gourmet sea salt crystals.',
    price: 450,
    image: 'https://images.unsplash.com/photo-1558961317-5f241202db89?q=80&w=500&auto=format&fit=crop',
    rating: 4.8,
    reviews: 85,
    category: 'cookies',
    tag: 'Heritage'
  },
  {
    id: 'p3',
    name: 'Royale Hamper',
    description: 'The ultimate luxury gift compilation of our finest cakes, cookies, and gifts.',
    price: 3400,
    image: 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?q=80&w=500&auto=format&fit=crop',
    rating: 5.0,
    reviews: 42,
    category: 'gifts',
    tag: 'Exclusive'
  },
  {
    id: 'p4',
    name: 'Red Velvet Bliss',
    description: 'Fluffy red velvet layers filled with our signature vanilla cream cheese swirl.',
    price: 1100,
    image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?q=80&w=500&auto=format&fit=crop',
    rating: 4.7,
    reviews: 215,
    category: 'cakes',
    tag: 'Best Seller',
    isEgglessAvailable: true,
    availableWeights: [0.5, 1, 2],
    availableFlavors: ['Original Cream Cheese', 'Choco Swirl'],
    serves: '6-8 People',
    prepTime: '3 Hours',
    sweetness: 'Medium'
  },
  {
    id: 'p5',
    name: 'Summer Berry Tart',
    description: 'Fresh Mahabaleshwar strawberries and blueberries in a buttery shortcrust shell.',
    price: 220,
    image: 'https://images.unsplash.com/photo-1519869325930-281384150729?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 56,
    category: 'savories',
    tag: 'Fresh'
  },
  {
    id: 'p6',
    name: 'Pistachio Rose',
    description: 'Premium Persian rosewater sponge, crushed Iranian pistachios, 100% vegetarian recipe.',
    price: 1350,
    image: 'https://images.unsplash.com/photo-1534432127792-6ee29f6d6120?q=80&w=500&auto=format&fit=crop',
    rating: 4.8,
    reviews: 92,
    category: 'cakes',
    tag: 'Eggless',
    isEgglessAvailable: true,
    availableWeights: [0.5, 1, 2],
    availableFlavors: ['Pistachio Rose', 'Cardamom Rose'],
    serves: '6-8 People',
    prepTime: '4 Hours',
    sweetness: 'Balanced'
  },
  {
    id: 'p7',
    name: 'Classic Red Velvet',
    description: 'Indulgent cream cheese layers, deep scarlet sponge, cocoa-scented crumbs.',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 180,
    category: 'cakes',
    tag: 'Popular'
  },
  {
    id: 'p8',
    name: 'Parisian Macarons',
    description: 'Assorted box of 6 delicate almond shells filled with chocolate, pistachio, and strawberry ganache.',
    price: 350,
    image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?q=80&w=500&auto=format&fit=crop',
    rating: 4.8,
    reviews: 74,
    category: 'cookies',
    tag: 'Trending'
  },
  {
    id: 'p9',
    name: 'Walnut Heritage',
    description: 'Our original legacy cake recipe from 1954 featuring toasted organic walnuts and rich honey syrup.',
    price: 550,
    image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 164,
    category: 'cakes',
    tag: 'Since 1954'
  },
  {
    id: 'p10',
    name: 'Sourdough Loaf',
    description: 'Naturally fermented for 36 hours. Open crumb, thick crust, baked fresh daily.',
    price: 450,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 140,
    category: 'breads',
    tag: 'Artisanal'
  },
  {
    id: 'p11',
    name: 'Premium Belgian Chocolate Cake',
    description: 'Our signature Belgian Chocolate Cake is crafted with 70% dark single-origin Cacao Barry chocolate. Each layer is infused with a whisper of Madagascan vanilla and layered with a silken ganache that has been a MIDWAYS secret for three generations.',
    price: 1499,
    originalPrice: 1850,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 128,
    category: 'cakes',
    tag: 'Heritage Recipe',
    isEgglessAvailable: true,
    availableWeights: [0.5, 1, 2],
    availableFlavors: ['Classic Belgian', 'Hazelnut Praline', 'Salted Caramel'],
    serves: '6-8 People',
    prepTime: '4 Hours',
    sweetness: 'Balanced'
  },
  {
    id: 'p12',
    name: 'Osmania Biscuits (Box of 20)',
    description: 'Hyderabad\'s classic Osmania Biscuits, baked fresh with real butter and a touch of salt.',
    price: 320,
    image: 'https://images.unsplash.com/photo-1548364538-60b952c308b9?q=80&w=500&auto=format&fit=crop', // Cookie / biscuit look
    rating: 4.8,
    reviews: 95,
    category: 'cookies',
    tag: 'Legacy Recipe'
  }
];

export const ADDONS: Addon[] = [
  {
    id: 'a1',
    name: 'Celebration Candles',
    price: 199,
    image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?q=80&w=200&auto=format&fit=crop',
    category: 'candles'
  },
  {
    id: 'a2',
    name: 'Gold Party Poppers',
    price: 350,
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=200&auto=format&fit=crop',
    category: 'poppers'
  },
  {
    id: 'a3',
    name: 'Sparkling White Grape',
    price: 899,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=200&auto=format&fit=crop',
    category: 'drinks'
  },
  {
    id: 'a4',
    name: 'Midnight Lily Bouquet',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=200&auto=format&fit=crop',
    category: 'flowers'
  },
  {
    id: 'a5',
    name: 'Golden Candle Set',
    price: 149,
    image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?q=80&w=200&auto=format&fit=crop',
    category: 'candles'
  },
  {
    id: 'a6',
    name: 'Heritage Gift Wrap',
    price: 80,
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200&auto=format&fit=crop',
    category: 'gift-wrap'
  },
  {
    id: 'a7',
    name: 'Artisan Macarons (4pcs)',
    price: 450,
    image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?q=80&w=200&auto=format&fit=crop',
    category: 'macarons'
  }
];
