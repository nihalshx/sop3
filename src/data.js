export const PROMO = { code: 'VYBE30', pct: 30 };
export const FREE_SHIP = 100;

export const products = [
  { id: 'daisy-shirt', name: 'Daisy Shirt', price: 58, cat: 'women', tags: ['new'], rating: 5, reviews: '129', bg: 'light',
    desc: 'An oversized corduroy overshirt with dropped shoulders and deep patch pockets. Wear it buttoned as a shirt or open as a light jacket.', colors: ['#c9a36b', '#3b3b3b', '#7d8a5c'] },
  { id: 'rei-blue-jacket', name: 'Rei Blue Jacket', price: 67, cat: 'women', tags: ['new'], rating: 5, reviews: '92', bg: 'light',
    desc: 'A washed-denim puffer with a roomy hood and oversized flap pockets. Light fill, big shape.', colors: ['#3f6fb0', '#1c1c1c'] },
  { id: 'rozz-jacket', name: 'Rozz Jacket', price: 55, cat: 'men', tags: ['new'], rating: 5, reviews: '72', bg: 'light',
    desc: 'A clean suede-touch bomber in deep olive brown with ribbed collar, cuffs and hem.', colors: ['#4a3b22', '#1c1c1c', '#8c5a3c'] },
  { id: 'molly-jacket', name: 'Molly Jacket', price: 48, compareAt: 64, cat: 'women', tags: ['best', 'sale'], rating: 5, reviews: '3k', bg: 'grad',
    desc: 'A cropped boucle jacket in camel with contrast black trim. Polished up top, relaxed everywhere else.', colors: ['#c9a36b', '#efe7da'] },
  { id: 'pop-star-neon-jacket', name: 'Pop Star Neon Jacket', price: 70, cat: 'women', tags: ['best'], rating: 5, reviews: '2k', bg: 'grad',
    desc: 'Neon lime with western fringe across the sleeves. Built for the front row and the stage.', colors: ['#b4f000', '#ff2fa0'] },
  { id: 'gaby-half-zipped', name: 'Gaby Half-Zipped', price: 45, compareAt: 60, cat: 'women', tags: ['best', 'sale'], rating: 5, reviews: '3k', bg: 'grad',
    desc: 'A cloud-soft sherpa pullover with a stand collar and half zip. The one you will not take off.', colors: ['#f2efe9', '#2a2a2a', '#b98b6b'] },
  { id: 'smith-sweatshirt', name: 'Smith Sweatshirt', price: 39, cat: 'women', tags: ['best'], rating: 5, reviews: '5k', bg: 'grad',
    desc: 'Heavyweight charcoal fleece with a hand-finished paint splatter print. No two are exactly alike.', colors: ['#3a3a3d', '#e9e9e9'] },
  { id: 'kato-windbreaker', name: 'Kato Windbreaker', price: 62, cat: 'men', tags: ['featured'], rating: 5, reviews: '840', bg: 'grad',
    desc: 'A cobalt shell that shrugs off wind and light rain. Packable hood, two-way zip, zero fuss.', colors: ['#1447c8', '#0b0b0b', '#f5c400'] },
  { id: 'dex-varsity-bomber', name: 'Dex Varsity Bomber', price: 84, compareAt: 105, cat: 'men', tags: ['featured', 'sale'], rating: 5, reviews: '1k', bg: 'grad',
    desc: 'Cream body, black striped sleeves and a chenille chest patch. A campus classic cut slightly oversized.', colors: ['#f1e6cf', '#0b0b0b'] },
  { id: 'finn-cardigan', name: 'Finn Cardigan', price: 52, cat: 'men', tags: ['featured'], rating: 4, reviews: '310', bg: 'grad',
    desc: 'A chunky emerald knit cardigan with horn-look buttons. Soft enough for Sunday, sharp enough for Monday.', colors: ['#0e6b3a', '#7a1f2b'] },
  { id: 'nova-moto-jacket', name: 'Nova Moto Jacket', price: 96, compareAt: 120, cat: 'women', tags: ['featured', 'sale'], rating: 5, reviews: '1k', bg: 'grad',
    desc: 'A cropped vegan-leather moto with asymmetric zip and polished hardware.', colors: ['#111111', '#6b1d1d'] },
  { id: 'milo-puffer-vest', name: 'Milo Puffer Vest', price: 34, cat: 'kids', tags: ['new'], rating: 5, reviews: '214', bg: 'grad',
    desc: 'A bright orange puffer vest that keeps small adventurers warm and easy to spot.', colors: ['#ff6a1a', '#1447c8'] },
  { id: 'lila-hoodie', name: 'Lila Hoodie Set', price: 42, compareAt: 56, cat: 'kids', tags: ['sale'], rating: 5, reviews: '167', bg: 'grad',
    desc: 'A lilac fleece hoodie paired with a soft washed-denim jacket. Sold together, worn everywhere.', colors: ['#a98fd6', '#5b83b5'] },
];

products.forEach((p) => { p.img = `/img/${p.id}.webp`; });

export const byId = (id) => products.find((p) => p.id === id);
export const money = (n) => `$${n.toFixed(2)}`;
export const pctOff = (p) => (p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0);

export const collections = {
  all: { title: 'All Products', blurb: 'Every piece in the current drop.', filter: () => true },
  men: { title: 'Men', blurb: 'Bombers, shells and knits with attitude.', filter: (p) => p.cat === 'men' },
  women: { title: 'Women', blurb: 'Statement outerwear and everyday heavy hitters.', filter: (p) => p.cat === 'women' },
  kids: { title: 'Kids', blurb: 'Big color for small humans.', filter: (p) => p.cat === 'kids' },
  featured: { title: 'Featured', blurb: 'Editor picks from this season.', filter: (p) => p.tags.includes('featured') || p.tags.includes('best') },
  new: { title: 'New Arrival', blurb: 'Fresh in this week.', filter: (p) => p.tags.includes('new') },
  best: { title: 'Best Seller', blurb: 'The pieces everyone keeps coming back for.', filter: (p) => p.tags.includes('best') },
  sale: { title: 'Sale', blurb: 'Marked down. Stack code VYBE30 for 30% more off.', filter: (p) => p.tags.includes('sale') },
};
