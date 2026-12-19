import type { Tone } from './types';

/**
 * Seed data loaded into MySQL by `npm run db:setup`. Prices are DEMO prices in BDT.
 * After the first setup, manage everything from the admin panel instead of this file.
 */

export interface SeedCategory { slug: string; name: string; nameBn: string; blurb: string; tone: Tone; parent?: string; image?: string }
export interface SeedVariant { sku: string; label: string; price: number; mrp?: number }
export interface SeedProduct {
  id: string; slug: string; name: string; nameBn: string; brand: string; category: string; image: string;
  summary: string; description: string; details: Record<string, string>; variants: SeedVariant[]; tags: string[];
  origin: string; minOrder: number; inStock: boolean; featured?: boolean; demo?: boolean;
  orderStep?: number; maxOrder?: number;
  /** Opening stock per variant (default 100). */
  stock?: number[];
  /** Bulk prices per variant SKU: [minQty, unit price in taka]. */
  tiers?: Record<string, [number, number][]>;
}

const tk = (n: number) => Math.round(n * 100);
const v = (sku: string, label: string, price: number, mrp?: number): SeedVariant => ({ sku, label, price: tk(price), ...(mrp ? { mrp: tk(mrp) } : {}) });
export const tierPrice = tk;

const c = (slug: string, name: string, nameBn: string, blurb: string, tone: Tone, parent?: string, image?: string): SeedCategory => ({ slug, name, nameBn, blurb, tone, parent, image });

export const categories: SeedCategory[] = [
  c('sauces-condiments', 'Sauces & Condiments', 'সস ও কন্ডিমেন্টস', 'Soy, oyster, BBQ, mayo, mustard', 'red', undefined, '/products/p04.webp'),
  c('asian-sauces', 'Asian Sauces', 'এশিয়ান সস', 'Soy, oyster, fish sauce, seasoning', 'red', 'sauces-condiments', '/products/p23.webp'),
  c('western-sauces', 'Western Sauces & Mayo', 'ওয়েস্টার্ন সস ও মেয়োনিজ', 'BBQ, mayo, mustard, peri-peri, pizza sauce', 'red', 'sauces-condiments', '/products/p05.webp'),
  c('ketchup-chili-sauce', 'Ketchup & Chili Sauce', 'কেচাপ ও চিলি সস', 'Bulk jerry cans and bottles', 'red', 'sauces-condiments', '/products/p14.webp'),
  c('vinegar-dressings', 'Vinegar & Dressings', 'ভিনেগার', 'White vinegar and dressings', 'red', 'sauces-condiments', '/products/p02.webp'),

  c('dairy-cheese', 'Cheese, Butter & Dairy', 'চিজ, বাটার ও ডেইরি', 'Mozzarella, burger slices, butter oil', 'yellow', undefined, '/products/p07.webp'),
  c('cheese', 'Cheese', 'চিজ', 'Mozzarella and burger slices', 'yellow', 'dairy-cheese', '/products/p06.webp'),
  c('butter-ghee', 'Butter & Ghee', 'বাটার ও ঘি', 'Butter oil and ghee', 'yellow', 'dairy-cheese', '/products/p01.webp'),
  c('milk-cream', 'Milk & Cream', 'দুধ ও ক্রিম', 'Milk powder, condensed milk, cream', 'yellow', 'dairy-cheese'),

  c('canned-jarred', 'Canned & Jarred', 'ক্যান ও জার ফুড', 'Tuna, mushroom, baby corn, jalapeño', 'green', undefined, '/products/p19.webp'),
  c('canned-vegetables', 'Canned Vegetables', 'ক্যানড সবজি', 'Mushroom, baby corn, jalapeño', 'green', 'canned-jarred', '/products/p03.webp'),
  c('canned-fish-meat', 'Canned Fish & Meat', 'ক্যানড মাছ ও মাংস', 'Tuna and more', 'green', 'canned-jarred', '/products/p25.webp'),
  c('coconut-milk-paste', 'Coconut Milk & Paste', 'নারিকেল দুধ ও পেস্ট', 'Coconut milk, tomato paste', 'green', 'canned-jarred', '/products/p09.webp'),

  c('fresh-produce', 'Fresh Vegetables & Eggs', 'তাজা সবজি ও ডিম', 'Onion, potato, garlic, ginger, eggs', 'green'),
  c('vegetables', 'Vegetables', 'সবজি', 'Onion, potato, garlic, ginger', 'green', 'fresh-produce'),
  c('eggs-poultry', 'Eggs & Poultry', 'ডিম ও মুরগি', 'Egg trays and frozen chicken', 'green', 'fresh-produce'),

  c('rice-oil-staples', 'Rice, Oil & Staples', 'চাল, তেল ও নিত্যপণ্য', 'Rice, dal, flour, sugar, oil', 'yellow'),
  c('rice', 'Rice', 'চাল', 'Aromatic and everyday rice', 'yellow', 'rice-oil-staples'),
  c('aromatic-rice', 'Aromatic Rice', 'সুগন্ধি চাল', 'Chinigura and basmati', 'yellow', 'rice'),
  c('everyday-rice', 'Everyday Rice', 'সাধারণ চাল', 'Miniket and more', 'yellow', 'rice'),
  c('cooking-oil', 'Cooking Oil', 'রান্নার তেল', 'Soybean and mustard oil', 'yellow', 'rice-oil-staples'),
  c('dal-flour', 'Dal & Flour', 'ডাল ও আটা-ময়দা', 'Lentils, atta, maida', 'yellow', 'rice-oil-staples'),
  c('sugar-salt', 'Sugar & Salt', 'চিনি ও লবণ', 'Bulk sugar and salt', 'yellow', 'rice-oil-staples'),

  c('spices-seasoning', 'Spices & Seasoning', 'মসলা ও সিজনিং', 'Chicken powder, methi, masala', 'cream', undefined, '/products/p13.webp'),
  c('ground-spices', 'Ground Spices', 'গুঁড়া মসলা', 'Turmeric, chili and more', 'cream', 'spices-seasoning'),
  c('whole-spices', 'Whole Spices', 'গোটা মসলা', 'Cumin and more', 'cream', 'spices-seasoning'),
  c('masala-mixes', 'Masala & Seasoning Mixes', 'মসলা মিক্স', 'Garam masala, chicken powder, methi', 'cream', 'spices-seasoning', '/products/p28.webp'),

  c('pasta-snacks', 'Pasta, Noodles & Snacks', 'পাস্তা, নুডলস ও স্ন্যাকস', 'Macaroni, noodles, frozen snacks', 'orange', undefined, '/products/p12.webp'),
  c('pasta-noodles', 'Pasta & Noodles', 'পাস্তা ও নুডলস', 'Macaroni and egg noodles', 'orange', 'pasta-snacks', '/products/p12.webp'),
  c('frozen-snacks', 'Frozen Snacks', 'ফ্রোজেন স্ন্যাকস', 'Fries, nuggets, paratha, samosa', 'orange', 'pasta-snacks'),
  c('ready-to-fry', 'Ready to Fry', 'রেডি টু ফ্রাই', 'Fuchka and more', 'orange', 'pasta-snacks', '/products/p08.webp'),

  c('syrups-beverage', 'Syrups, Drinks & Baking', 'সিরাপ, পানীয় ও বেকিং', 'Syrups, coffee, tea, water, baking', 'brown', undefined, '/products/p27.webp'),
  c('syrups', 'Dessert Syrups', 'ডেজার্ট সিরাপ', 'Chocolate, strawberry, caramel', 'brown', 'syrups-beverage', '/products/p16.webp'),
  c('coffee-tea', 'Coffee & Tea', 'কফি ও চা', 'Creamer, tea leaves', 'brown', 'syrups-beverage', '/products/p10.webp'),
  c('drinks', 'Water & Soft Drinks', 'পানি ও কোমল পানীয়', 'Cases of water and soft drinks', 'brown', 'syrups-beverage'),
  c('baking', 'Baking', 'বেকিং', 'Cocoa, baking powder, corn flour', 'brown', 'syrups-beverage', '/products/p11.webp'),

  c('pickles', 'Pickles & Achar', 'আচার', 'Olive, mango and more', 'green', undefined, '/products/p17.webp'),

  c('packaging', 'Packaging & Disposables', 'প্যাকেজিং ও ডিসপোজেবল', 'Containers, boxes, cups, foil', 'cream'),
  c('food-containers', 'Containers & Boxes', 'কন্টেইনার ও বক্স', 'Takeaway containers, pizza and burger boxes', 'cream', 'packaging'),
  c('cups-cutlery', 'Cups & Cutlery', 'কাপ ও কাটলারি', 'Paper cups and more', 'cream', 'packaging'),
  c('foil-wraps', 'Foil & Wraps', 'ফয়েল ও র‍্যাপ', 'Aluminium foil and wraps', 'cream', 'packaging'),
  c('cleaning-hygiene', 'Cleaning & Hygiene', 'পরিষ্কার ও স্বাস্থ্যবিধি', 'Tissue, gloves, dish liquid', 'cream', 'packaging'),
];

const img = (n: number) => `/products/p${String(n).padStart(2, '0')}.webp`;
const demoImg = (slug: string) => `/products/demo/${slug}.svg`;

const STORE_DRY = 'Store in a cool, dry place away from direct sunlight.';
const STORE_FRIDGE = 'Refrigerate after opening and use within the time shown on the pack.';

type DemoRow = readonly [slug: string, name: string, nameBn: string, category: string, shape: string, variants: readonly (readonly [string, number, number?])[], summary: string, description: string, brand?: string, extra?: Partial<SeedProduct>];

/** Demo products (placeholder data, generated SVG images). `shape` picks the illustration. */
export const demoRows: DemoRow[] = [
  ['miniket-rice-25kg', 'Miniket Rice 25 kg', 'মিনিকেট চাল ২৫ কেজি', 'everyday-rice', 'sack', [['25 kg sack', 1950, 2050]], 'Everyday white rice for plain rice and fried rice.', 'Polished miniket rice in a 25 kg sack, the everyday choice for plain rice, fried rice and set menus.', undefined, { tiers: { 'RB-D011': [[5, 1910], [10, 1880]] } }],
  ['chinigura-rice-25kg', 'Chinigura Aromatic Rice 25 kg', 'চিনিগুড়া চাল ২৫ কেজি', 'aromatic-rice', 'sack', [['25 kg sack', 3350]], 'Small-grain aromatic rice for polao and kacchi.', 'Fragrant small-grain chinigura rice for polao, morog polao, kacchi and payesh.', undefined, { tiers: { 'RB-D021': [[5, 3290]] } }],
  ['basmati-rice-5kg', 'Basmati Rice 5 kg', 'বাসমতি চাল ৫ কেজি', 'aromatic-rice', 'pouch', [['5 kg bag', 1120, 1200]], 'Long-grain basmati for biryani.', 'Extra-long basmati rice that stays separate after cooking — ideal for biryani and jeera rice.'],
  ['soybean-oil-5l', 'Soybean Oil 5 L', 'সয়াবিন তেল ৫ লিটার', 'cooking-oil', 'jerrycan', [['5 L can', 880, 920], ['16 L tin', 2750]], 'Refined soybean oil for frying and cooking.', 'Refined, fortified soybean oil for deep frying, curries and everyday cooking.', undefined, { tiers: { 'RB-D042': [[5, 2700]] } }],
  ['mustard-oil-5l', 'Mustard Oil 5 L', 'সরিষার তেল ৫ লিটার', 'cooking-oil', 'jerrycan', [['5 L can', 1240]], 'Pungent mustard oil for bhorta and achar.', 'Cold-pressed mustard oil with a sharp, pungent aroma for bhorta, fish curry and pickles.'],
  ['masoor-dal-5kg', 'Masoor Dal 5 kg', 'মসুর ডাল ৫ কেজি', 'dal-flour', 'pouch', [['5 kg bag', 590]], 'Split red lentils, cleaned and sorted.', 'Cleaned and sorted split red lentils for daily dal, khichuri and haleem.'],
  ['atta-flour-10kg', 'Atta Flour 10 kg', 'আটা ১০ কেজি', 'dal-flour', 'sack', [['10 kg bag', 560]], 'Whole-wheat atta for ruti and parata.', 'Whole-wheat atta that makes soft ruti and layered parata.'],
  ['maida-flour-25kg', 'Maida Flour 25 kg', 'ময়দা ২৫ কেজি', 'dal-flour', 'sack', [['25 kg sack', 1280, 1350]], 'Refined flour for naan, puri and bakery.', 'Fine refined flour for naan, puri, samosa sheets, cakes and pizza dough.'],
  ['sugar-10kg', 'White Sugar 10 kg', 'চিনি ১০ কেজি', 'sugar-salt', 'pouch', [['10 kg bag', 1320]], 'Refined white sugar for tea and desserts.', 'Refined white sugar for tea, juice, desserts and baking.'],
  ['iodized-salt-25kg', 'Iodized Salt 25 kg', 'আয়োডিনযুক্ত লবণ ২৫ কেজি', 'sugar-salt', 'sack', [['25 kg sack', 920]], 'Free-flowing iodized salt, bulk sack.', 'Free-flowing iodized salt in a 25 kg catering sack.'],
  ['turmeric-powder-1kg', 'Turmeric Powder 1 kg', 'হলুদ গুঁড়া ১ কেজি', 'ground-spices', 'pouch', [['1 kg pack', 410]], 'Bright turmeric for curries.', 'Finely ground turmeric with strong colour for curries, dal and marinades.'],
  ['chili-powder-1kg', 'Red Chili Powder 1 kg', 'মরিচ গুঁড়া ১ কেজি', 'ground-spices', 'pouch', [['1 kg pack', 470]], 'Hot red chili powder for curries.', 'Hot red chili powder for curries, tandoori marinade and chutneys.'],
  ['cumin-whole-1kg', 'Whole Cumin 1 kg', 'জিরা ১ কেজি', 'whole-spices', 'pouch', [['1 kg pack', 940]], 'Whole cumin seeds for tempering.', 'Aromatic whole cumin seeds for tadka, jeera rice and roasted spice mixes.'],
  ['garam-masala-500g', 'Garam Masala 500 g', 'গরম মসলা ৫০০ গ্রাম', 'masala-mixes', 'box', [['500 g box', 510]], 'Blended whole-spice masala.', 'A balanced blend of cardamom, cinnamon, clove and pepper for rezala, korma and biryani.'],
  ['frozen-french-fries-2-5kg', 'Frozen French Fries 2.5 kg', 'ফ্রোজেন ফ্রেঞ্চ ফ্রাই ২.৫ কেজি', 'frozen-snacks', 'pouch', [['2.5 kg bag', 1120, 1200]], 'Straight-cut fries, fry from frozen.', 'Straight-cut potato fries. Fry from frozen at 175 °C for 3–4 minutes.', undefined, { tiers: { 'RB-D151': [[4, 1080], [10, 1050]] } }],
  ['chicken-nuggets-1kg', 'Chicken Nuggets 1 kg', 'চিকেন নাগেটস ১ কেজি', 'frozen-snacks', 'box', [['1 kg pack', 700]], 'Breaded chicken nuggets, frozen.', 'Breaded chicken nuggets for kids’ menus, platters and snacks. Keep frozen.'],
  ['food-container-750ml-50', 'Food Container 750 ml (50 pcs)', 'ফুড কন্টেইনার ৭৫০ মিলি', 'food-containers', 'box', [['Pack of 50', 640]], 'Microwave-safe takeaway containers with lids.', 'Leak-resistant, microwave-safe plastic containers with lids for takeaway and delivery.', 'RB Pack', { tiers: { 'RB-D171': [[10, 600], [20, 580]] } }],
  ['paper-cup-8oz-100', 'Paper Cup 8 oz (100 pcs)', 'পেপার কাপ ৮ আউন্স', 'cups-cutlery', 'cups', [['Pack of 100', 340]], 'Hot drink paper cups.', 'Single-wall paper cups for tea and coffee, 8 oz.', 'RB Pack'],
  ['aluminium-foil-roll-45cm', 'Aluminium Foil Roll 45 cm', 'অ্যালুমিনিয়াম ফয়েল রোল', 'foil-wraps', 'roll', [['45 cm × 100 m', 1180]], 'Heavy-duty catering foil.', 'Heavy-duty catering foil for wrapping rolls, grilling and covering trays.', 'RB Pack'],
  ['tissue-napkin-10-packs', 'Tissue Napkin (10 packs)', 'টিস্যু ন্যাপকিন', 'cleaning-hygiene', 'box', [['10 × 100 pcs', 440]], 'Soft table napkins.', 'Soft two-ply table napkins, 10 packs of 100.', 'RB Pack'],
  // added: fuller catalog
  ['tomato-paste-800g', 'Tomato Paste 800 g', 'টমেটো পেস্ট ৮০০ গ্রাম', 'coconut-milk-paste', 'can', [['800 g can', 320, 350]], 'Concentrated tomato paste for gravies and pizza.', 'Double-concentrated tomato paste that thickens and colours curries, pasta sauces and pizza bases.'],
  ['cooking-cream-1l', 'Cooking Cream 1 L', 'কুকিং ক্রিম ১ লিটার', 'milk-cream', 'carton', [['1 L carton', 690]], 'Heat-stable cream for sauces and soups.', 'UHT cooking cream that does not split when boiled — for white sauce pasta, korma and cream soups.'],
  ['full-cream-milk-powder-1kg', 'Full Cream Milk Powder 1 kg', 'ফুল ক্রিম মিল্ক পাউডার ১ কেজি', 'milk-cream', 'pouch', [['1 kg pack', 980, 1040]], 'Milk powder for tea, sweets and bakery.', 'Instant full-cream milk powder for milk tea, firni, payesh and bakery items.', undefined, { tiers: { 'RB-D231': [[10, 950]] } }],
  ['condensed-milk-397g', 'Sweetened Condensed Milk 397 g', 'কনডেন্সড মিল্ক ৩৯৭ গ্রাম', 'milk-cream', 'can', [['397 g can', 160], ['Carton of 24', 3650]], 'Condensed milk for tea stalls and desserts.', 'Thick sweetened condensed milk for milk tea, puddings and desserts. Also in cartons of 24.'],
  ['egg-noodles-1kg', 'Egg Noodles 1 kg', 'এগ নুডলস ১ কেজি', 'pasta-noodles', 'pouch', [['1 kg pack', 260]], 'Chowmein noodles for Chinese menus.', 'Thin egg noodles that stay springy in chowmein and soup noodles.', undefined, { orderStep: 2 }],
  ['frozen-paratha-20pcs', 'Frozen Paratha (20 pcs)', 'ফ্রোজেন পরোটা ২০ পিস', 'frozen-snacks', 'box', [['Pack of 20', 330]], 'Layered paratha, cook from frozen.', 'Flaky layered paratha. Cook from frozen on a hot tawa, 2 minutes each side.'],
  ['vegetable-samosa-50pcs', 'Vegetable Samosa (50 pcs)', 'ভেজিটেবল সমুচা ৫০ পিস', 'frozen-snacks', 'box', [['Pack of 50', 520]], 'Ready-to-fry vegetable samosa.', 'Crisp triangular samosa with spiced vegetable filling. Fry from frozen.'],
  ['tea-leaves-1kg', 'Black Tea Leaves 1 kg', 'চা পাতা ১ কেজি', 'coffee-tea', 'pouch', [['1 kg pack', 560]], 'Strong CTC tea for milk tea.', 'Strong, bright CTC black tea from Sylhet gardens for milk tea and red tea.'],
  ['mineral-water-500ml-24', 'Drinking Water 500 ml (24 bottles)', 'খাবার পানি ৫০০ মিলি (২৪টি)', 'drinks', 'crate', [['Case of 24', 360]], 'Purified drinking water, case of 24.', 'Purified and mineralised drinking water in 500 ml bottles, case of 24.', undefined, { tiers: { 'RB-D291': [[10, 340]] } }],
  ['cola-250ml-24', 'Cola Soft Drink 250 ml (24 cans)', 'কোলা ২৫০ মিলি (২৪টি)', 'drinks', 'crate', [['Case of 24', 900]], 'Chilled-serve cola cans for combos.', 'Fizzy cola in 250 ml cans, ideal for burger and pizza combos. Case of 24.'],
  ['baking-powder-500g', 'Baking Powder 500 g', 'বেকিং পাউডার ৫০০ গ্রাম', 'baking', 'pouch', [['500 g pack', 280]], 'Double-acting baking powder.', 'Double-acting baking powder for cakes, muffins and pakora batter.'],
  ['corn-flour-1kg', 'Corn Flour 1 kg', 'কর্ন ফ্লাওয়ার ১ কেজি', 'baking', 'pouch', [['1 kg pack', 230]], 'Thickener for soups and coating.', 'Fine corn starch for thickening thai soup and for crispy chicken coating.'],
  ['vanilla-essence-500ml', 'Vanilla Essence 500 ml', 'ভ্যানিলা এসেন্স ৫০০ মিলি', 'baking', 'bottle', [['500 ml bottle', 380]], 'Vanilla flavour for desserts.', 'Concentrated vanilla flavour for cakes, custard, shakes and puddings.'],
  ['deshi-onion-5kg', 'Deshi Onion 5 kg', 'দেশি পেঁয়াজ ৫ কেজি', 'vegetables', 'sack', [['5 kg net', 450], ['25 kg sack', 2150]], 'Fresh local onion, sorted.', 'Sorted, dry deshi onion for curries, salad and frying. Prices follow the daily market.', 'RB Fresh'],
  ['potato-10kg', 'Potato 10 kg', 'আলু ১০ কেজি', 'vegetables', 'sack', [['10 kg net', 420], ['50 kg sack', 2000]], 'Fresh diamond potato.', 'Firm, clean diamond potatoes for fries, curry and bhorta.', 'RB Fresh'],
  ['garlic-1kg', 'Garlic 1 kg', 'রসুন ১ কেজি', 'vegetables', 'pouch', [['1 kg', 240]], 'Imported large-clove garlic.', 'Large-clove garlic that is quick to peel — saves prep time in busy kitchens.', 'RB Fresh'],
  ['ginger-1kg', 'Ginger 1 kg', 'আদা ১ কেজি', 'vegetables', 'pouch', [['1 kg', 260]], 'Fresh ginger for paste and tea.', 'Fresh, fibrous-free ginger for ginger-garlic paste, curries and tea.', 'RB Fresh'],
  ['farm-eggs-30pcs', 'Farm Eggs (30 pcs tray)', 'ফার্মের ডিম (৩০টি)', 'eggs-poultry', 'tray', [['Tray of 30', 420]], 'Fresh brown eggs by the tray.', 'Fresh brown farm eggs, 30 per tray, for breakfast menus, bakery and egg curry.', 'RB Fresh', { tiers: { 'RB-D381': [[10, 405]] } }],
  ['frozen-whole-chicken-1kg', 'Frozen Whole Chicken (1 kg, 10 pcs)', 'ফ্রোজেন মুরগি (১০টি)', 'eggs-poultry', 'box', [['Box of 10 × ~1 kg', 3200]], 'Cleaned whole broiler chicken, frozen.', 'Halal, cleaned whole broiler chickens of about 1 kg each, blast frozen. Box of 10.', 'RB Fresh'],
  ['pizza-box-10in-100', 'Pizza Box 10 inch (100 pcs)', 'পিজা বক্স ১০ ইঞ্চি', 'food-containers', 'box', [['Pack of 100', 1450]], 'Corrugated pizza boxes.', 'Sturdy corrugated pizza boxes with vents, 10 inch. Pack of 100.', 'RB Pack'],
  ['burger-box-100', 'Burger Box (100 pcs)', 'বার্গার বক্স (১০০টি)', 'food-containers', 'box', [['Pack of 100', 850]], 'Clamshell burger boxes.', 'Grease-resistant clamshell boxes for burgers and sandwiches. Pack of 100.', 'RB Pack'],
  ['disposable-gloves-100', 'Disposable Gloves (100 pcs)', 'ডিসপোজেবল গ্লাভস', 'cleaning-hygiene', 'box', [['Box of 100', 290]], 'Food-safe gloves for prep.', 'Food-safe disposable gloves for food prep and serving. Box of 100.', 'RB Pack'],
  ['dishwashing-liquid-5l', 'Dishwashing Liquid 5 L', 'ডিশ ওয়াশিং লিকুইড ৫ লিটার', 'cleaning-hygiene', 'jerrycan', [['5 L can', 650]], 'Grease-cutting dish liquid, bulk.', 'Concentrated, grease-cutting dishwashing liquid in a 5 litre can for commercial kitchens.', 'RB Pack'],
];

export const shapes: Record<string, string> = Object.fromEntries(demoRows.map((r) => [r[0], r[4]]));

export const products: SeedProduct[] = [
  {
    id: 'p01', stock: [60, 24], tiers: { 'RB-0102': [[6, 1680], [12, 1640]] }, slug: 'red-cow-butter-oil', name: 'Red Cow Butter Oil', nameBn: 'রেড কাউ বাটার ওয়েল',
    brand: 'Red Cow', category: 'butter-ghee', image: img(1), featured: true,
    summary: 'Pure butter oil made from cow’s milk — for biryani, polao and sweets.',
    description: 'Red Cow Butter Oil is clarified butter made from cow’s milk with a rich, nutty aroma. Restaurants use it to finish kacchi biryani, morog polao, parata and mishti, where a clean ghee flavour matters. The sealed tin keeps it fresh and easy to stack in a dry store.',
    details: { Brand: 'Red Cow', Type: 'Butter oil (ghee)', 'Pack sizes': '500 g, 900 g tin', Origin: 'Made from New Zealand cow’s milk', Storage: STORE_DRY, 'Best for': 'Biryani, polao, parata, sweets' },
    variants: [v('RB-0101', '500 g tin', 980, 1050), v('RB-0102', '900 g tin', 1720, 1850)],
    tags: ['ghee', 'butter oil', 'biryani'], origin: 'New Zealand / Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p02', slug: 'nurani-white-vinegar-750ml', name: 'Nurani White Vinegar', nameBn: 'নূরানি হোয়াইট ভিনেগার',
    brand: 'Nurani', category: 'vinegar-dressings', image: img(2),
    summary: 'Synthetic white vinegar for salad, pickling and marinades.',
    description: 'Clear, sharp white vinegar for everyday kitchen use: salad dressings, onion pickle, Chinese sauces and meat marinades. The 750 ml bottle is easy to pour on a busy line.',
    details: { Brand: 'Nurani', Type: 'Synthetic white vinegar', Volume: '750 ml', Origin: 'Bangladesh', Storage: STORE_DRY, 'Best for': 'Salad, pickling, Chinese cooking' },
    variants: [v('RB-0201', '750 ml bottle', 85)],
    tags: ['vinegar', 'salad'], origin: 'Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p03', slug: 'delicia-young-baby-corn-400g', name: 'Delicia Young Baby Corn', nameBn: 'ডেলিসিয়া বেবি কর্ণ',
    brand: 'Delicia', category: 'canned-vegetables', image: img(3),
    summary: 'Whole young baby corn in brine, ready to use.',
    description: 'Tender whole baby corn packed in light brine. Drain and add straight to chop suey, Thai soups, stir-fries and vegetable sides — no trimming or blanching needed.',
    details: { Brand: 'Delicia', Type: 'Canned baby corn', 'Net weight': '400 g', Origin: 'Thailand', Storage: STORE_FRIDGE, 'Best for': 'Chop suey, Thai soup, stir-fry' },
    variants: [v('RB-0301', '400 g can', 210, 230)],
    tags: ['baby corn', 'canned', 'chinese'], origin: 'Thailand', minOrder: 1, inStock: true,
  },
  {
    id: 'p04', tiers: { 'RB-0403': [[6, 790]] }, slug: 'alfa-mayonnaise', name: 'Alfa Mayonnaise', nameBn: 'আলফা ম্যায়োনিজ',
    brand: 'Alfa', category: 'western-sauces', image: img(4), featured: true,
    summary: 'Creamy mayonnaise for burgers, sandwiches and dips.',
    description: 'Thick, creamy mayonnaise that holds its shape in burgers, shawarma and club sandwiches, and makes a quick base for garlic or spicy mayo dips. Three jar sizes to match your sales volume.',
    details: { Brand: 'Alfa', Type: 'Mayonnaise', 'Pack sizes': '236 ml, 473 ml, 946 ml jar', Storage: STORE_FRIDGE, 'Best for': 'Burger, shawarma, sandwich, dips' },
    variants: [v('RB-0401', '236 ml jar', 260), v('RB-0402', '473 ml jar', 460, 490), v('RB-0403', '946 ml jar', 820, 880)],
    tags: ['mayo', 'burger', 'fast food'], origin: 'Imported', minOrder: 1, inStock: true,
  },
  {
    id: 'p05', slug: 'american-garden-bbq-sauce-510g', name: 'American Garden BBQ Sauce', nameBn: 'আমেরিকান গার্ডেন বিবিকিউ সস',
    brand: 'American Garden', category: 'western-sauces', image: img(5),
    summary: 'Original U.S. classic BBQ sauce, smoky and sweet.',
    description: 'Smoky, tangy-sweet BBQ sauce for wings, ribs, grilled chicken and BBQ pizza. Available as the local pack and the imported original.',
    details: { Brand: 'American Garden', Flavour: 'Original U.S. Classic', 'Net weight': '510 g', Storage: STORE_FRIDGE, 'Best for': 'Wings, grill, BBQ pizza' },
    variants: [v('RB-0501', '510 g · local pack', 430), v('RB-0502', '510 g · imported original', 590, 640)],
    tags: ['bbq', 'grill', 'wings'], origin: 'USA / Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p06', stock: [8], tiers: { 'RB-0601': [[5, 2290]] }, slug: 'happy-valley-burger-cheese-slices-84', name: 'Happy Valley Burger Cheese Slices (84 pcs)', nameBn: 'হ্যাপি ভ্যালি স্লাইস চিজ ৮৪ পিস',
    brand: 'Happy Valley', category: 'cheese', image: img(6), featured: true,
    summary: 'Australian processed cheese slices, 84 per pack.',
    description: 'Individually layered processed cheese slices that melt evenly on burgers, melts and toasted sandwiches. The 84-slice catering pack keeps the cost per burger low.',
    details: { Brand: 'Happy Valley', Type: 'Processed cheese slices', Count: '84 slices', Origin: 'Australia', Storage: 'Keep refrigerated at 0–4 °C.', 'Best for': 'Burger, sandwich, melts' },
    variants: [v('RB-0601', 'Pack of 84 slices', 2350, 2500)],
    tags: ['cheese', 'burger'], origin: 'Australia', minOrder: 1, inStock: true,
  },
  {
    id: 'p07', stock: [120, 40], tiers: { 'RB-0702': [[5, 1520], [10, 1490]] }, slug: 'classic-mozzarella-cheese', name: 'Classic Mozzarella Cheese', nameBn: 'ক্লাসিক মজরেলা চিজ',
    brand: 'Super Milk', category: 'cheese', image: img(7), featured: true,
    summary: 'Pizza mozzarella with a good stretch — 250 g ball or 1 kg (4 balls).',
    description: 'Low-moisture mozzarella that browns well and gives a clean cheese pull on pizza, lasagne and cheese naan. Buy single 250 g balls or the 1 kg pack of four.',
    details: { Brand: 'Super Milk', Type: 'Mozzarella cheese', 'Pack sizes': '250 g (1 ball), 1 kg (4 balls)', Storage: 'Keep refrigerated at 0–4 °C.', 'Best for': 'Pizza, lasagne, cheese naan' },
    variants: [v('RB-0701', '250 g · 1 ball', 410), v('RB-0702', '1 kg · 4 balls', 1560, 1640)],
    tags: ['mozzarella', 'pizza', 'cheese'], origin: 'Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p08', slug: 'gol-gappa-fuchka-ready-to-fry', name: 'Gol Gappa Fuchka (Ready to Fry)', nameBn: 'ইন্ডিয়ান গোল গাপ্পা ফুসকা',
    brand: 'Assorted Imports', category: 'ready-to-fry', image: img(8),
    summary: 'Crunchy Indian pani puri, fry and serve.',
    description: 'Ready-to-fry gol gappa discs that puff evenly in hot oil. Serve as fuchka, pani puri or dahi puri on your snacks menu.',
    details: { Type: 'Ready-to-fry pani puri', Origin: 'India', Storage: STORE_DRY, 'How to use': 'Deep fry in hot oil for a few seconds until puffed.', 'Best for': 'Fuchka, pani puri, chaat' },
    variants: [v('RB-0801', '1 pack', 170)],
    tags: ['fuchka', 'snacks', 'chaat'], origin: 'India', minOrder: 2, inStock: true,
  },
  {
    id: 'p09', slug: 'aroy-thai-lite-coconut-milk-400ml', name: 'Lite Coconut Milk', nameBn: 'কোকোনাট মিল্ক ৪০০ মিলি',
    brand: 'Assorted Imports', category: 'coconut-milk-paste', image: img(9),
    summary: 'Light coconut milk for Thai curry, soups and desserts.',
    description: 'Smooth, light coconut milk for Thai green and red curries, tom kha soup, malai curry and desserts. Shake the can before opening.',
    details: { Type: 'Coconut milk (lite)', Volume: '400 ml can', Origin: 'Thailand', Storage: STORE_FRIDGE, 'Best for': 'Thai curry, malai curry, desserts' },
    variants: [v('RB-0901', '400 ml can', 250, 270)],
    tags: ['coconut milk', 'thai'], origin: 'Thailand', minOrder: 1, inStock: true,
  },
  {
    id: 'p10', stock: [3], slug: 'nestle-coffee-mate-1kg', name: 'Nestlé Coffee-mate 1 kg', nameBn: 'নেসক্যাফে কফিমেট ১ কেজি',
    brand: 'Nestlé', category: 'coffee-tea', image: img(10), featured: true,
    summary: 'Coffee creamer bulk pack for cafés.',
    description: 'Non-dairy coffee creamer that dissolves quickly in hot coffee and tea. The 1 kg bulk pack suits cafés, office canteens and restaurants serving coffee all day.',
    details: { Brand: 'Nestlé', Type: 'Coffee creamer', 'Net weight': '1 kg', Storage: STORE_DRY, 'Best for': 'Coffee, tea, cold coffee' },
    variants: [v('RB-1001', '1 kg pack', 1290, 1380)],
    tags: ['coffee', 'creamer', 'cafe'], origin: 'Imported', minOrder: 1, inStock: true,
  },
  {
    id: 'p11', slug: 'selbourne-cocoa-powder', name: 'Selbourne Cocoa Powder', nameBn: 'মালয়েশিয়ান কোকো পাউডার',
    brand: 'Selbourne', category: 'baking', image: img(11),
    summary: 'Malaysian cocoa powder for cakes, shakes and hot chocolate.',
    description: 'Deep brown cocoa powder from Malaysia for brownies, chocolate cake, cold coffee, shakes and hot chocolate. Repacked in 100 g and 250 g, or buy the 500 g pack.',
    details: { Brand: 'Selbourne', Type: 'Cocoa powder', 'Pack sizes': '100 g, 250 g, 500 g', Origin: 'Malaysia', Storage: STORE_DRY, 'Best for': 'Baking, shakes, hot chocolate' },
    variants: [v('RB-1101', '100 g', 170), v('RB-1102', '250 g', 400), v('RB-1103', '500 g', 760, 800)],
    tags: ['cocoa', 'baking', 'dessert'], origin: 'Malaysia', minOrder: 1, inStock: true,
  },
  {
    id: 'p12', orderStep: 2, tiers: { 'RB-1201': [[20, 84], [50, 80]] }, slug: 'hat-macaroni-pasta-500g', name: 'Hat Macaroni Pasta 500 g', nameBn: 'হাট এর পাস্তা ৫০০ গ্রাম',
    brand: 'Hat', category: 'pasta-noodles', image: img(12),
    summary: 'Durum wheat macaroni for pasta dishes.',
    description: 'Elbow macaroni that keeps its bite after boiling. Use for white-sauce pasta, macaroni and cheese, and pasta salad.',
    details: { Brand: 'Hat', Type: 'Macaroni pasta', 'Net weight': '500 g', 'Cooking time': '9 minutes', Storage: STORE_DRY, 'Best for': 'White-sauce pasta, mac & cheese' },
    variants: [v('RB-1201', '500 g pack', 90, 100)],
    tags: ['pasta', 'macaroni'], origin: 'Imported', minOrder: 2, inStock: true,
  },
  {
    id: 'p13', slug: 'chicken-seasoning-powder-800g', name: 'Chicken Seasoning Powder 800 g', nameBn: 'হারসি বাংলাদেশি চিকেন পাউডার',
    brand: 'Hershe', category: 'masala-mixes', image: img(13),
    summary: 'Chicken stock powder for soups, fried rice and gravies.',
    description: 'Savoury chicken seasoning powder that builds a quick stock base for thai soup, fried rice, chowmein and gravies. The 800 g pack lasts a busy kitchen through many services.',
    details: { Brand: 'Hershe', Type: 'Chicken seasoning powder', 'Net weight': '800 g', Origin: 'Bangladesh', Storage: STORE_DRY, 'Best for': 'Soup, fried rice, chowmein' },
    variants: [v('RB-1301', '800 g pack', 620)],
    tags: ['chicken powder', 'seasoning', 'chinese'], origin: 'Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p14', stock: [35, 30], tiers: { 'RB-1401': [[5, 890], [10, 870]], 'RB-1402': [[5, 850], [10, 830]] }, slug: 'nurani-chili-tomato-sauce-5l', name: 'Nurani Chili / Tomato Sauce 5 L', nameBn: 'নূরানি চিলি/ টমেটো সস ৫ লিটার',
    brand: 'Nurani', category: 'ketchup-chili-sauce', image: img(14), featured: true,
    summary: 'Bulk jerry can sauce for fast food counters.',
    description: 'Catering-size chili and tomato sauce in a 5 litre (about 4.5 kg) jerry can. Refill your dispensers for burgers, fries, rolls and snacks at a much lower cost per serving than bottles.',
    details: { Brand: 'Nurani', 'Pack size': '5 litre (≈4.5 kg) jerry can', Flavours: 'Chili, Tomato', Origin: 'Bangladesh', Storage: STORE_DRY, 'Best for': 'Fast food, snacks, dispensers' },
    variants: [v('RB-1401', 'Chili sauce · 5 L', 920, 980), v('RB-1402', 'Tomato sauce · 5 L', 880, 940)],
    tags: ['ketchup', 'chili sauce', 'bulk'], origin: 'Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p15', slug: 'american-garden-jalapeno-sliced-454g', name: 'American Garden Sliced Jalapeño', nameBn: 'আমেরিকান গার্ডেন জেলাপিনো',
    brand: 'American Garden', category: 'canned-vegetables', image: img(15),
    summary: 'Sliced jalapeño peppers in brine, 454 g jar.',
    description: 'Crunchy sliced jalapeños for pizza, nachos, burgers and wraps. Ready to use straight from the jar.',
    details: { Brand: 'American Garden', Type: 'Sliced jalapeño pepper', 'Net weight': '454 g jar', Origin: 'USA', Storage: STORE_FRIDGE, 'Best for': 'Pizza, nachos, burger' },
    variants: [v('RB-1501', '454 g jar', 500, 540)],
    tags: ['jalapeno', 'pizza topping'], origin: 'USA', minOrder: 1, inStock: true,
  },
  {
    id: 'p16', slug: 'hersheys-chocolate-syrup-680g', name: 'Chocolate Syrup 680 g', nameBn: 'হারসিজ চকোলেট সিরাপ',
    brand: 'Hershey’s', category: 'syrups', image: img(16),
    summary: 'Chocolate syrup for shakes, coffee and desserts.',
    description: 'Pourable chocolate syrup for milkshakes, cold coffee, waffles and ice-cream sundaes. Choose the imported Hershey’s (India) or the Bangladeshi Nurani option.',
    details: { Type: 'Chocolate syrup', 'Net weight': '680 g', Options: 'Hershey’s (India), Nurani (Bangladesh)', Storage: STORE_DRY, 'Best for': 'Shakes, cold coffee, desserts' },
    variants: [v('RB-1601', 'Hershey’s · India', 640, 690), v('RB-1602', 'Nurani · Bangladesh', 410)],
    tags: ['chocolate', 'syrup', 'dessert'], origin: 'India / Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p17', slug: 'nurani-olive-pickle-1kg', name: 'Nurani Olive Pickle 1 kg', nameBn: 'নূরানি জলপাই আচার ১ কেজি',
    brand: 'Nurani', category: 'pickles', image: img(17),
    summary: 'Sweet-sour jolpai achar for khichuri and bhorta platters.',
    description: 'Traditional Bangladeshi olive (jolpai) pickle in mustard oil and spices. A favourite side with khichuri, polao and thali platters.',
    details: { Brand: 'Nurani', Type: 'Olive pickle (jolpai achar)', 'Net weight': '1 kg jar', Origin: 'Bangladesh', Storage: STORE_DRY, 'Best for': 'Khichuri, thali, platters' },
    variants: [v('RB-1701', '1 kg jar', 360)],
    tags: ['achar', 'pickle'], origin: 'Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p18', slug: 'american-garden-us-mustard-227g', name: 'American Garden U.S. Mustard', nameBn: 'মাস্টার্ড পেস্ট ২২৭ গ্রাম',
    brand: 'American Garden', category: 'western-sauces', image: img(18),
    summary: 'Classic yellow mustard in a squeeze bottle.',
    description: 'Mild, tangy yellow mustard for hot dogs, burgers, sandwiches and dressings. Squeeze bottle for quick, clean service.',
    details: { Brand: 'American Garden', Type: 'Yellow mustard', 'Net weight': '227 g', Origin: 'USA', Storage: STORE_FRIDGE, 'Best for': 'Hot dog, burger, dressing' },
    variants: [v('RB-1801', '227 g bottle', 270)],
    tags: ['mustard', 'fast food'], origin: 'USA', minOrder: 1, inStock: true,
  },
  {
    id: 'p19', slug: 'swiss-garden-whole-mushroom', name: 'Swiss Garden Whole Mushroom', nameBn: 'মাশরুম ছোট/ বড় ক্যান',
    brand: 'Swiss Garden', category: 'canned-vegetables', image: img(19),
    summary: 'Whole button mushrooms in brine — small and large can.',
    description: 'Whole button mushrooms, ready to slice for pizza, pasta, mushroom soup and Chinese dishes. Small can for low volume, large catering can for busy kitchens (subject to availability).',
    details: { Brand: 'Swiss Garden', Type: 'Whole mushroom in brine', 'Pack sizes': 'Small can, large catering can', Storage: STORE_FRIDGE, 'Best for': 'Pizza, pasta, soup' },
    variants: [v('RB-1901', 'Small can', 190), v('RB-1902', 'Large catering can', 690, 740)],
    tags: ['mushroom', 'canned', 'pizza topping'], origin: 'Imported', minOrder: 1, inStock: true,
  },
  {
    id: 'p20', slug: 'maggi-seasoning-sauce-680ml', name: 'Maggi Seasoning Sauce 680 ml', nameBn: 'ম্যাগি সস ৬৮০ মিলি',
    brand: 'Maggi', category: 'asian-sauces', image: img(20),
    summary: 'Savoury seasoning sauce — Bangladeshi or Thailand bottle.',
    description: 'Concentrated savoury seasoning sauce that adds depth to fried rice, noodles, soups and marinades. A few drops go a long way. Available as the local bottle or the imported Thailand bottle.',
    details: { Brand: 'Maggi', Type: 'Seasoning sauce', Volume: '680 ml', Options: 'Bangladesh, Thailand', Storage: STORE_DRY, 'Best for': 'Fried rice, noodles, marinades' },
    variants: [v('RB-2001', '680 ml · Bangladesh', 340), v('RB-2002', '680 ml · Thailand', 510, 550)],
    tags: ['seasoning', 'thai', 'chinese'], origin: 'Bangladesh / Thailand', minOrder: 1, inStock: true,
  },
  {
    id: 'p21', slug: 'oyster-sauce-760ml', name: 'Oyster Sauce 760 ml', nameBn: 'ওয়েস্টার সস',
    brand: 'Assorted Imports', category: 'asian-sauces', image: img(21), featured: true,
    summary: 'Thick oyster sauce for Chinese and Thai cooking.',
    description: 'Glossy, savoury oyster sauce for beef with oyster sauce, chowmein, fried rice and stir-fried greens. Choose the Bangladeshi or Chinese bottle.',
    details: { Type: 'Oyster sauce', Volume: '760 ml', Options: 'Bangladesh, China', Storage: STORE_FRIDGE, 'Best for': 'Stir-fry, chowmein, fried rice' },
    variants: [v('RB-2101', '760 ml · Bangladesh', 310), v('RB-2102', '760 ml · China', 440, 470)],
    tags: ['oyster sauce', 'chinese'], origin: 'Bangladesh / China', minOrder: 1, inStock: true,
  },
  {
    id: 'p22', stock: [0], slug: 'maggi-seasoning-sauce-thailand-200ml', name: 'Maggi Seasoning Sauce (Thailand) 200 ml', nameBn: 'থাইল্যান্ড ম্যাগি সস ২০০ মিলি',
    brand: 'Maggi', category: 'asian-sauces', image: img(22),
    summary: 'Small bottle of Thai Maggi seasoning.',
    description: 'The same savoury Thai Maggi seasoning in a smaller 200 ml bottle — handy for the pass, tables or smaller kitchens.',
    details: { Brand: 'Maggi', Type: 'Seasoning sauce', Volume: '200 ml', Origin: 'Thailand', Storage: STORE_DRY, 'Best for': 'Noodles, eggs, fried rice' },
    variants: [v('RB-2201', '200 ml bottle', 210)],
    tags: ['seasoning', 'thai'], origin: 'Thailand', minOrder: 1, inStock: true,
  },
  {
    id: 'p23', tiers: { 'RB-2302': [[12, 215]] }, slug: 'kikkoman-soy-sauce-1l', name: 'Soy Sauce 1 L', nameBn: 'কিককমিন সয়াসস ১ লিটার',
    brand: 'Kikkoman', category: 'asian-sauces', image: img(23),
    summary: 'Naturally brewed soy sauce — premium or local 1 L.',
    description: 'Naturally brewed Kikkoman soy sauce for sushi, dim sum dips and premium Asian dishes, or a budget local soy sauce for everyday fried rice and chowmein.',
    details: { Type: 'Soy sauce', Volume: '1 litre', Options: 'Kikkoman (imported), Local', Storage: STORE_DRY, 'Best for': 'Fried rice, chowmein, dips' },
    variants: [v('RB-2301', 'Kikkoman · 1 L', 760, 820), v('RB-2302', 'Local · 1 L', 230)],
    tags: ['soy sauce', 'chinese', 'japanese'], origin: 'Imported / Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p24', slug: 'nurani-mango-pickle-1kg', name: 'Nurani Mango Pickle 1 kg', nameBn: 'নূরানি আমের আচার ১ কেজি',
    brand: 'Nurani', category: 'pickles', image: img(24),
    summary: 'Spicy aamer achar for rice and khichuri platters.',
    description: 'Spicy green mango pickle in mustard oil, the classic side for khichuri, bhuna khichuri and set-menu platters.',
    details: { Brand: 'Nurani', Type: 'Mango pickle (aamer achar)', 'Net weight': '1 kg jar', Origin: 'Bangladesh', Storage: STORE_DRY, 'Best for': 'Khichuri, rice platters' },
    variants: [v('RB-2401', '1 kg jar', 340)],
    tags: ['achar', 'pickle', 'mango'], origin: 'Bangladesh', minOrder: 1, inStock: true,
  },
  {
    id: 'p25', slug: 'nautilus-lite-tuna-185g', name: 'Nautilus Lite Tuna 185 g', nameBn: 'নটিলাস টুনা ফিশ ১৮৫ গ্রাম',
    brand: 'Nautilus', category: 'canned-fish-meat', image: img(25),
    summary: 'Tuna chunks, less sodium, for salads and sandwiches.',
    description: 'Lite tuna chunks with less sodium. Ready for tuna sandwiches, salads, pasta and pizza toppings — just drain and use.',
    details: { Brand: 'Nautilus', Type: 'Canned tuna (lite)', 'Net weight': '185 g', Storage: STORE_FRIDGE, 'Best for': 'Sandwich, salad, pasta' },
    variants: [v('RB-2501', '185 g can', 310, 330)],
    tags: ['tuna', 'canned', 'salad'], origin: 'Imported', minOrder: 1, inStock: true,
  },
  {
    id: 'p26', slug: 'silver-pomfret-fish-sauce-760ml', name: 'Silver Pomfret Fish Sauce 760 ml', nameBn: 'সিলভার পমফ্রেট ফিশ সস',
    brand: 'Silver Pomfret', category: 'asian-sauces', image: img(26),
    summary: 'Thai fish sauce for authentic Thai cooking.',
    description: 'Clear, salty fish sauce that gives Thai soups, curries, papaya salad and fried rice their authentic taste. Bangladeshi and Thailand bottles available.',
    details: { Brand: 'Silver Pomfret', Type: 'Fish sauce', Volume: '760 ml', Options: 'Bangladesh, Thailand', Storage: STORE_DRY, 'Best for': 'Thai soup, curry, salad' },
    variants: [v('RB-2601', '760 ml · Bangladesh', 270), v('RB-2602', '760 ml · Thailand', 370)],
    tags: ['fish sauce', 'thai'], origin: 'Bangladesh / Thailand', minOrder: 1, inStock: true,
  },
  {
    id: 'p27', slug: 'dessert-syrup-623g', name: 'Dessert Syrup 623 g — Chocolate / Strawberry / Caramel', nameBn: 'চকলেট/ স্ট্রবেরি/ কেরামেল সিরাপ',
    brand: 'Hershey’s', category: 'syrups', image: img(27), featured: true,
    summary: 'Three dessert syrup flavours for shakes and sundaes.',
    description: 'Squeeze-bottle dessert syrups in chocolate, strawberry and caramel. Drizzle on waffles, pancakes, sundaes, frappes and milkshakes.',
    details: { Type: 'Dessert syrup', 'Net weight': '623 g', Flavours: 'Chocolate, Strawberry, Caramel', Storage: STORE_DRY, 'Best for': 'Shakes, waffles, sundaes' },
    variants: [v('RB-2701', 'Chocolate · 623 g', 600), v('RB-2702', 'Strawberry · 623 g', 600), v('RB-2703', 'Caramel · 623 g', 630)],
    tags: ['syrup', 'dessert', 'cafe'], origin: 'Imported', minOrder: 1, inStock: true,
  },
  {
    id: 'p28', slug: 'mdh-kasoori-methi-25g', name: 'MDH Kasoori Methi 25 g', nameBn: 'কাসুরি মেথি পাতা ২৫ গ্রাম',
    brand: 'MDH', category: 'masala-mixes', image: img(28),
    summary: 'Dried fenugreek leaves for butter chicken and naan.',
    description: 'Aromatic dried fenugreek leaves. Crush between your palms and add at the end of cooking for butter chicken, dal makhani, paneer dishes and naan.',
    details: { Brand: 'MDH', Type: 'Dried fenugreek leaves', 'Net weight': '25 g box', Origin: 'India', Storage: STORE_DRY, 'Best for': 'Butter chicken, dal, naan' },
    variants: [v('RB-2801', '25 g box', 110)],
    tags: ['methi', 'indian', 'spice'], origin: 'India', minOrder: 2, inStock: true,
  },
  {
    id: 'p29', slug: 'nandos-peri-peri-sauce-xx-hot-250g', name: 'Nando’s Peri-Peri Sauce XX Hot', nameBn: 'নান্দস পেরি পেরি সস',
    brand: 'Nando’s', category: 'western-sauces', image: img(29),
    summary: 'Extra-hot peri-peri sauce, 250 g.',
    description: 'Fiery African bird’s-eye chilli sauce for peri-peri chicken, wings, fries and burgers. Use as a marinade or a table sauce.',
    details: { Brand: 'Nando’s', Heat: 'XX Hot', 'Net weight': '250 g', Storage: STORE_DRY, 'Best for': 'Peri-peri chicken, wings, fries' },
    variants: [v('RB-2901', '250 g bottle', 640, 690)],
    tags: ['peri peri', 'hot sauce', 'chicken'], origin: 'South Africa', minOrder: 1, inStock: true,
  },
  {
    id: 'p30', tiers: { 'RB-3001': [[6, 510], [12, 495]] }, slug: 'ragu-pizza-sauce-396g', name: 'Ragú Pizza Sauce 396 g', nameBn: 'রাগু পিজা সস ৩৯৬ গ্রাম',
    brand: 'Ragú', category: 'western-sauces', image: img(30), featured: true,
    summary: 'Homemade-style pizza sauce, ready to spread.',
    description: 'Ready-to-spread pizza sauce with tomato, herbs and garlic. Saves prep time and keeps every pizza consistent.',
    details: { Brand: 'Ragú', Type: 'Pizza sauce', 'Net weight': '396 g jar', Origin: 'USA', Storage: STORE_FRIDGE, 'Best for': 'Pizza, garlic bread, pasta' },
    variants: [v('RB-3001', '396 g jar', 530, 570)],
    tags: ['pizza sauce', 'italian'], origin: 'USA', minOrder: 1, inStock: true,
  },


  ...demoRows.map(([slug, name, nameBn, category, , vars, summary, description, brand, extra], i): SeedProduct => {
    const n = String(i + 1).padStart(2, '0');
    return {
      id: `d${n}`, slug, name, nameBn, brand: brand ?? 'RB Select', category, image: demoImg(slug), summary, description,
      details: { Brand: brand ?? 'RB Select', Pack: vars.map((x) => x[0]).join(', '), Storage: STORE_DRY, Note: 'Demo product — replace with real data.' },
      variants: vars.map((x, j) => v(`RB-D${n}${j + 1}`, x[0], x[1], x[2])),
      tags: [category, 'demo'], origin: 'Bangladesh', minOrder: 1, inStock: true, demo: true, ...extra,
    };
  }),
];
