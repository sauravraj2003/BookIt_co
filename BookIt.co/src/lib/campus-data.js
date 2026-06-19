/**
 * Campus vendor, menu, and collection data.
 * Structured so it can be replaced with a backend fetch later.
 *
 * @typedef {'canteen'|'barber'} VendorKind
 *
 * @typedef {Object} Vendor
 * @property {string} id
 * @property {string} name
 * @property {VendorKind} kind
 * @property {string} location
 * @property {string} image
 * @property {string} tagline
 * @property {number} rating
 * @property {number} reviews
 * @property {number} avgPrep
 * @property {number} queue
 * @property {boolean} open
 * @property {number} rewardsRate
 * @property {string[]} tags
 * @property {number} lat
 * @property {number} lng
 *
 * @typedef {Object} MenuItem
 * @property {string} id
 * @property {string} vendorId
 * @property {string} [vendorName]
 * @property {string} name
 * @property {string} desc
 * @property {number} price
 * @property {number} prep
 * @property {string} image
 * @property {string} category
 * @property {number} [popularity]
 * @property {number} [rating]
 */

import deliImg from '@/assets/canteen-deli.jpg';
import coffeeImg from '@/assets/canteen-coffee.jpg';
import noodleImg from '@/assets/canteen-noodle.jpg';
import bowlsImg from '@/assets/canteen-bowls.jpg';
import sandwichImg from '@/assets/food-sandwich.jpg';
import grilledcheeseImg from '@/assets/item-grilledcheese.jpg';
import pokebowlImg from '@/assets/item-pokebowl.jpg';
import coffeeItemImg from '@/assets/item-coffee.jpg';
import dessertImg from '@/assets/item-dessert.jpg';
import friesImg from '@/assets/item-fries.jpg';

const canteenImgs = [deliImg, coffeeImg, noodleImg, bowlsImg];
const cuisines = [
  ['North Indian', 'Snacks'],
  ['South Indian', 'Beverages'],
  ['Chinese', 'Noodles'],
  ['Continental', 'Sandwiches'],
  ['Punjabi', 'Thali'],
  ['Bakery', 'Coffee'],
];

const CAMPUS_LAT = 22.3149;
const CAMPUS_LNG = 87.3105;

function pinFor(i) {
  const angle = (i * 137.5) * (Math.PI / 180);
  const r = 0.004 + (i % 5) * 0.0015;
  return { lat: CAMPUS_LAT + Math.sin(angle) * r, lng: CAMPUS_LNG + Math.cos(angle) * r };
}

const canteens = Array.from({ length: 14 }, (_, i) => {
  const num = i + 1;
  return {
    id: `hall-${num}-canteen`,
    name: `Hall ${num} Canteen`,
    kind: 'canteen',
    location: `Hall ${num} · Ground Floor`,
    image: canteenImgs[i % canteenImgs.length],
    tagline: ['Home-style meals', 'Quick bites & chai', 'Late-night menu', 'Famous for paratha'][i % 4],
    rating: +(3.8 + ((i * 7) % 12) / 10).toFixed(1),
    reviews: 120 + i * 47,
    avgPrep: 8 + ((i * 3) % 14),
    queue: (i * 3) % 9,
    open: i % 7 !== 0,
    rewardsRate: 2 + (i % 4),
    tags: cuisines[i % cuisines.length],
    ...pinFor(i),
  };
});

canteens.push({
  id: 'mama-mio',
  name: 'Mama Mio',
  kind: 'canteen',
  location: 'Food Court · Block C',
  image: bowlsImg,
  tagline: 'Wood-fired pizzas & pasta',
  rating: 4.6,
  reviews: 1820,
  avgPrep: 18,
  queue: 6,
  open: true,
  rewardsRate: 5,
  tags: ['Italian', 'Pizza'],
  ...pinFor(15),
});

const barbers = [
  { id: 'hall-2-barber', name: 'Hall 2 Barber', kind: 'barber', location: 'Hall 2 · Basement', image: coffeeImg, tagline: 'Classic cuts & shaves', rating: 4.4, reviews: 312, avgPrep: 20, queue: 3, open: true, rewardsRate: 3, tags: ['Haircut', 'Beard', 'Grooming'], ...pinFor(20) },
  { id: 'old-shop-barber', name: 'Old Shop Barber', kind: 'barber', location: 'Behind Main Library', image: deliImg, tagline: 'Since 1987 · campus legend', rating: 4.7, reviews: 904, avgPrep: 25, queue: 7, open: true, rewardsRate: 2, tags: ['Haircut', 'Hot Towel', 'Grooming'], ...pinFor(22) },
  { id: 'main-gate-barber', name: 'Main Gate Barber', kind: 'barber', location: 'Main Gate Plaza', image: noodleImg, tagline: 'Walk-ins welcome', rating: 4.2, reviews: 188, avgPrep: 18, queue: 2, open: false, rewardsRate: 2, tags: ['Haircut', 'Styling', 'Grooming'], ...pinFor(24) },
  { id: 'campus-cuts', name: 'Campus Cuts', kind: 'barber', location: 'Student Union · Level 1', image: bowlsImg, tagline: 'Modern fades & clean lines', rating: 4.5, reviews: 541, avgPrep: 22, queue: 4, open: true, rewardsRate: 3, tags: ['Haircut', 'Fade', 'Beard', 'Grooming'], ...pinFor(26) },
  { id: 'blade-brothers', name: 'Blade Brothers', kind: 'barber', location: 'Sports Complex · Ground Floor', image: sandwichImg, tagline: 'Premium grooming for men', rating: 4.6, reviews: 723, avgPrep: 30, queue: 5, open: true, rewardsRate: 4, tags: ['Haircut', 'Shave', 'Grooming', 'Styling'], ...pinFor(28) },
];

export const vendors = [...canteens, ...barbers];
export const getVendor = (id) => vendors.find((v) => v.id === id);

const foodCatalog = [
  { name: 'Veg Thali', desc: 'Dal, sabzi, roti, rice, salad.', price: 80, prep: 8, image: sandwichImg, category: 'Lunch', tags: ['meals', 'thali'] },
  { name: 'Masala Dosa', desc: 'Crispy dosa, potato masala, sambar.', price: 60, prep: 7, image: grilledcheeseImg, category: 'Breakfast', tags: ['breakfast', 'south indian'] },
  { name: 'Idli Sambar', desc: 'Steamed rice cakes with sambar.', price: 40, prep: 5, image: grilledcheeseImg, category: 'Breakfast', tags: ['breakfast'] },
  { name: 'Aloo Paratha', desc: 'Stuffed flatbread with butter.', price: 45, prep: 6, image: sandwichImg, category: 'Breakfast', tags: ['breakfast', 'snacks'] },
  { name: 'Maggi Masala', desc: 'Classic two-minute, hostel-style.', price: 35, prep: 4, image: friesImg, category: 'Maggi', tags: ['snacks', 'maggi'] },
  { name: 'Cheese Maggi', desc: 'Loaded with melted cheese.', price: 55, prep: 5, image: friesImg, category: 'Maggi', tags: ['snacks', 'maggi'] },
  { name: 'Veg Maggi Bowl', desc: 'Capsicum, onion, tomato, spice.', price: 50, prep: 5, image: friesImg, category: 'Maggi', tags: ['snacks', 'maggi'] },
  { name: 'Cold Coffee', desc: 'Iced, frothy, sweet.', price: 50, prep: 3, image: coffeeItemImg, category: 'Coffee', tags: ['drinks', 'coffee', 'beverages'] },
  { name: 'Hot Cappuccino', desc: 'Double shot, foamed milk.', price: 70, prep: 4, image: coffeeItemImg, category: 'Coffee', tags: ['drinks', 'coffee'] },
  { name: 'Filter Coffee', desc: 'South Indian decoction.', price: 30, prep: 3, image: coffeeItemImg, category: 'Coffee', tags: ['drinks', 'coffee', 'south indian'] },
  { name: 'Masala Chai', desc: 'Cardamom, ginger, full cream.', price: 20, prep: 2, image: coffeeItemImg, category: 'Tea', tags: ['drinks', 'tea', 'beverages'] },
  { name: 'Lemon Iced Tea', desc: 'Refreshing summer drink.', price: 40, prep: 2, image: coffeeItemImg, category: 'Tea', tags: ['drinks', 'tea'] },
  { name: 'Green Tea', desc: 'Antioxidant boost.', price: 35, prep: 2, image: coffeeItemImg, category: 'Tea', tags: ['drinks', 'tea', 'healthy'] },
  { name: 'Mango Shake', desc: 'Alphonso pulp, full milk.', price: 75, prep: 3, image: coffeeItemImg, category: 'Shake', tags: ['drinks', 'shake'] },
  { name: 'Banana Shake', desc: 'Energy fuel.', price: 60, prep: 3, image: coffeeItemImg, category: 'Shake', tags: ['drinks', 'shake'] },
  { name: 'Oreo Shake', desc: 'Cookies & cream.', price: 90, prep: 4, image: coffeeItemImg, category: 'Shake', tags: ['drinks', 'shake'] },
  { name: 'Fresh Lime Soda', desc: 'Salt or sweet.', price: 30, prep: 2, image: coffeeItemImg, category: 'Beverage', tags: ['drinks', 'beverages'] },
  { name: 'Buttermilk', desc: 'Spiced, chilled.', price: 25, prep: 2, image: coffeeItemImg, category: 'Beverage', tags: ['drinks', 'beverages', 'healthy'] },
  { name: 'Paneer Roll', desc: 'Spicy paneer in flaky paratha.', price: 70, prep: 6, image: pokebowlImg, category: 'Snacks', tags: ['snacks'] },
  { name: 'French Fries', desc: 'Salt, pepper, ketchup.', price: 50, prep: 5, image: friesImg, category: 'Fast Food', tags: ['snacks', 'fast food'] },
  { name: 'Veg Burger', desc: 'Crispy patty, fresh veg.', price: 65, prep: 6, image: friesImg, category: 'Fast Food', tags: ['snacks', 'fast food'] },
  { name: 'Cheese Pizza Slice', desc: 'Wood-fired, mozzarella.', price: 110, prep: 8, image: pokebowlImg, category: 'Fast Food', tags: ['snacks', 'fast food', 'pizza'] },
  { name: 'Veg Biryani', desc: 'Long grain, slow cooked.', price: 120, prep: 10, image: sandwichImg, category: 'Dinner', tags: ['meals', 'dinner', 'biryani'] },
  { name: 'Dal Khichdi', desc: 'Comfort one-pot.', price: 60, prep: 7, image: sandwichImg, category: 'Dinner', tags: ['meals', 'dinner'] },
  { name: 'Poha', desc: 'Light flattened rice.', price: 30, prep: 4, image: sandwichImg, category: 'Healthy', tags: ['healthy', 'breakfast'] },
  { name: 'Sprout Salad', desc: 'Protein bowl.', price: 55, prep: 3, image: pokebowlImg, category: 'Healthy', tags: ['healthy'] },
  { name: 'Fruit Bowl', desc: 'Seasonal cut fruits.', price: 70, prep: 2, image: pokebowlImg, category: 'Healthy', tags: ['healthy', 'snacks'] },
  { name: 'Gulab Jamun', desc: 'Two pieces, warm.', price: 30, prep: 2, image: dessertImg, category: 'Dessert', tags: ['dessert', 'snacks'] },
  { name: 'Brownie', desc: 'Fudgy with walnuts.', price: 60, prep: 2, image: dessertImg, category: 'Dessert', tags: ['dessert'] },
  { name: 'Ice Cream Cup', desc: 'Vanilla or chocolate.', price: 40, prep: 1, image: dessertImg, category: 'Dessert', tags: ['dessert', 'snacks'] },
];

const barberServices = [
  { name: 'Haircut', desc: 'Classic scissor cut.', price: 80, prep: 20, image: coffeeImg, category: 'Services', tags: ['haircut', 'grooming'] },
  { name: 'Beard Trim', desc: 'Shape & line up.', price: 50, prep: 10, image: deliImg, category: 'Services', tags: ['beard', 'beard trim', 'grooming'] },
  { name: 'Hot Towel Shave', desc: 'Full shave, hot towel finish.', price: 120, prep: 25, image: noodleImg, category: 'Services', tags: ['shave', 'grooming'] },
  { name: 'Hair Styling', desc: 'Modern styles & blowout.', price: 150, prep: 30, image: bowlsImg, category: 'Services', tags: ['styling', 'haircut', 'grooming'] },
];

export const menuByVendor = (id) => {
  const v = getVendor(id);
  if (!v) return [];
  if (v.kind === 'barber') {
    return barberServices.map((s, i) => ({ ...s, id: `${id}-${i}`, vendorId: id, vendorName: v.name }));
  }
  const offset = (parseInt(id.replace(/\D/g, '') || '0') * 3) % foodCatalog.length;
  const slice = [...foodCatalog.slice(offset), ...foodCatalog.slice(0, offset)].slice(0, 12);
  return slice.map((s, i) => ({
    ...s,
    id: `${id}-${i}`,
    vendorId: id,
    vendorName: v.name,
    popularity: ((i + offset) * 17) % 100,
    rating: +(3.5 + ((i + offset) % 15) / 10).toFixed(1),
  }));
};

export const allMenuItems = vendors
  .filter((v) => v.kind === 'canteen')
  .flatMap((v) => menuByVendor(v.id));

export const collections = [
  { id: 'must-try', title: 'Must-Try This Week', subtitle: 'Trending across campus', filter: (v) => v.rating >= 4.5 },
  { id: 'quickest', title: 'Quickest Queues', subtitle: 'Get in, get out', filter: (v) => v.queue <= 3 && v.open },
  { id: 'hidden-gems', title: 'Hidden Gems', subtitle: 'Low reviews, high quality', filter: (v) => v.reviews < 300 },
];

export const userFilters = [
  { id: 'open-now', label: 'Open Now' },
  { id: 'high-rewards', label: 'High Rewards' },
  { id: 'shakes', label: 'Shakes' },
  { id: 'snacks', label: 'Snacks' },
];

export const ratingFilters = [
  { id: 'any', label: 'All Ratings', min: 0 },
  { id: 'r2', label: '2★ & Above', min: 2 },
  { id: 'r3', label: '3★ & Above', min: 3 },
  { id: 'r4', label: '4★ & Above', min: 4 },
];

// Carousel categories removed per design update
export const carouselCategories = [];

// ---- BARBER COLLECTIONS ----
export const barberCollections = [
  { id: 'classic-cuts', title: 'Classic Cuts', subtitle: 'Timeless styles, perfect every time', filter: (v) => v.tags.some((t) => /haircut/i.test(t)) },
  { id: 'beard-grooming', title: 'Beard Grooming', subtitle: 'Shape, trim & define', filter: (v) => v.tags.some((t) => /beard|grooming/i.test(t)) },
  { id: 'hot-shaves', title: 'Hot Towel Shaves', subtitle: 'The full barber experience', filter: (v) => v.tags.some((t) => /shave|hot towel/i.test(t)) },
  { id: 'premium-styling', title: 'Premium Styling', subtitle: 'Fades, textures & modern looks', filter: (v) => v.tags.some((t) => /styling|fade/i.test(t)) },
];

// ---- FOOD COLLECTIONS ----
/**
 * @typedef {Object} FoodCollection
 * @property {string} slug
 * @property {string} title
 * @property {string} subtitle
 * @property {'price'|'category'} kind
 * @property {(m: MenuItem) => boolean} filter
 */

export const priceCollections = [
  { slug: 'under-50', title: 'Under ₹50', subtitle: 'Pocket-friendly picks', kind: 'price', filter: (m) => m.price <= 50 },
  { slug: 'under-80', title: 'Under ₹80', subtitle: 'Budget meals & combos', kind: 'price', filter: (m) => m.price <= 80 },
  { slug: 'under-100', title: 'Under ₹100', subtitle: 'Filling plates under a hundred', kind: 'price', filter: (m) => m.price <= 100 },
  { slug: 'under-120', title: 'Under ₹120', subtitle: 'A little treat', kind: 'price', filter: (m) => m.price <= 120 },
  { slug: 'under-150', title: 'Under ₹150', subtitle: 'Premium picks', kind: 'price', filter: (m) => m.price <= 150 },
];

const cat = (slug, title, subtitle, match) => ({
  slug, title, subtitle, kind: 'category',
  filter: (m) => match.test(m.category) || match.test(m.name),
});

export const categoryCollections = [
  cat('maggi', 'Maggi Collection', 'From classic to cheesy', /maggi/i),
  cat('shake', 'Shake Collection', 'Thick & frosty', /shake/i),
  cat('beverage', 'Beverage Collection', 'Chilled, fizzy, fresh', /beverage|lemon|buttermilk/i),
  cat('coffee', 'Coffee Collection', 'From filter to frappé', /coffee/i),
  cat('tea', 'Tea Collection', 'Chai & specialty teas', /tea|chai/i),
  cat('breakfast', 'Breakfast Collection', 'Start your day', /breakfast/i),
  cat('lunch', 'Lunch Collection', 'Heavy midday meals', /lunch|thali/i),
  cat('dinner', 'Dinner Collection', 'End the day right', /dinner|biryani/i),
  cat('snacks', 'Snacks Collection', 'Between-class bites', /snack/i),
  cat('healthy', 'Healthy Food Collection', 'Light & balanced', /healthy/i),
  cat('fast-food', 'Fast Food Collection', 'Pizza · burger · fries', /fast food|burger|pizza|fries/i),
  cat('dessert', 'Dessert Collection', 'Sweet endings', /dessert|brownie|ice cream/i),
];

export const allCollections = [...priceCollections, ...categoryCollections];
export const getCollection = (slug) => allCollections.find((c) => c.slug === slug);

/**
 * Global search across vendors + menu items.
 * Ranked by: rating → popularity → relevance score.
 * @param {string} query
 * @param {{ lat?: number, lng?: number }} [userLocation]
 * @returns {{ vendors: Vendor[], items: MenuItem[] }}
 */
export function globalSearch(query, userLocation) {
  if (!query || query.trim().length < 2) return { vendors: [], items: [] };
  const q = query.toLowerCase().trim();

  // Search vendors (canteens + barbers)
  const matchedVendors = vendors
    .filter((v) => {
      return (
        v.name.toLowerCase().includes(q) ||
        v.tagline.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q)) ||
        v.location.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.rating - a.rating);

  // Search menu items + barber services
  const allItems = [
    ...allMenuItems,
    ...barbers.flatMap((v) => menuByVendor(v.id)),
  ];

  const matchedItems = allItems
    .filter((m) => {
      return (
        m.name.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.tags && m.tags.some((t) => t.toLowerCase().includes(q)))
      );
    })
    .sort((a, b) => {
      const ratingDiff = (b.rating ?? 0) - (a.rating ?? 0);
      if (Math.abs(ratingDiff) > 0.1) return ratingDiff;
      return (b.popularity ?? 0) - (a.popularity ?? 0);
    });

  return { vendors: matchedVendors, items: matchedItems };
}
