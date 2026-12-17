import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();

const sellers = [
  { name: 'Sana Khiladi',   email: 'sana.crafts@example.com',    password: 'password123', role: 'seller', address: 'Model Town, Lahore',  phone: '03001234567', businessName: 'Sana Crafts',    skills: ['Handmade Crafts', 'Pottery', 'Woodwork'] },
  { name: 'Zainab Ahmed',   email: 'zainab.bakery@example.com',   password: 'password123', role: 'seller', address: 'Clifton, Karachi',    phone: '03217654321', businessName: 'Zainab Bakery',  skills: ['Baking', 'Cooking', 'Confectionery'] },
  { name: 'Ayesha Malik',   email: 'ayesha.wardrobe@example.com', password: 'password123', role: 'seller', address: 'F-7, Islamabad',      phone: '03339876543', businessName: 'Ayesha Wardrobe', skills: ['Stitching', 'Embroidery', 'Fashion Design'] },
  { name: 'Hira Khan',      email: 'hira.jewels@example.com',     password: 'password123', role: 'seller', address: 'Cantt, Multan',       phone: '03450000000', businessName: 'Hira Jewels',    skills: ['Jewelry Making', 'Kundan Work', 'Beading'] },
  { name: 'Fatima Siddiqui',email: 'fatima.health@example.com',   password: 'password123', role: 'seller', address: 'DHA, Lahore',         phone: '03111234567', businessName: 'Fatima Health',  skills: ['Health Products', 'Nutrition', 'Organic Foods'] },
];

const buildProducts = (sellerMap) => [
  // ── Handmade Crafts ───────────────────────────────────────────────
  {
    user: sellerMap['sana.crafts@example.com'],
    name: 'Traditional Pottery Vase',
    image: '/uploads/traditional_pottery_vase.webp',
    brand: 'Sana Crafts',
    category: 'Handmade Crafts',
    description: 'Handmade ceramic pottery vase with traditional Pakistani patterns. Each piece is uniquely crafted and kiln-fired for durability. Perfect as a home décor centerpiece or a thoughtful gift.',
    price: 2500,
    countInStock: 5,
    rating: 4.8,
    numReviews: 12,
    weight: 1.2,
    seoTags: ['pottery', 'handmade', 'vase', 'Pakistani crafts', 'home décor'],
    metaDescription: 'Buy handmade Pakistani pottery vase. Traditional craftsmanship, unique patterns.',
  },
  {
    user: sellerMap['sana.crafts@example.com'],
    name: 'Carved Wooden Box',
    image: '/uploads/carved_wooden_box.webp',
    brand: 'Sana Crafts',
    category: 'Handmade Crafts',
    description: 'Hand-carved wooden jewelry box with intricate floral designs. Made from premium sheesham wood, this box features a smooth interior lining ideal for storing jewelry, keepsakes, or small gifts.',
    price: 3800,
    countInStock: 3,
    rating: 5,
    numReviews: 8,
    weight: 0.8,
    seoTags: ['wooden box', 'handmade', 'jewelry box', 'carved wood', 'artisan'],
    metaDescription: 'Hand-carved wooden jewelry box with floral designs. Premium sheesham wood.',
  },

  // ── Baked Goods ───────────────────────────────────────────────────
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Chocolate Fudge Cake',
    image: '/uploads/chocolate_fudge_cake.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'Rich homemade chocolate fudge cake with a silky ganache topping. Baked fresh to order using premium Belgian chocolate. Available in 1 lb and 2 lb sizes. Perfect for birthdays and celebrations.',
    price: 2200,
    countInStock: 20,
    rating: 5,
    numReviews: 25,
    weight: 1.0,
    seoTags: ['chocolate cake', 'homemade', 'bakery', 'fudge cake', 'birthday cake'],
    metaDescription: 'Homemade chocolate fudge cake with ganache. Freshly baked in Karachi.',
  },
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Strawberry Cream Cake',
    image: '/uploads/strawberry_cake.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'Light and fluffy sponge cake layered with fresh strawberry cream and whole strawberries. A refreshing treat for any occasion. Made with no artificial flavors.',
    price: 2400,
    countInStock: 15,
    rating: 4.9,
    numReviews: 18,
    weight: 1.0,
    seoTags: ['strawberry cake', 'cream cake', 'homemade', 'bakery', 'fresh cake'],
    metaDescription: 'Fresh strawberry cream cake, homemade with real strawberries.',
  },
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Premium Nan Khatai',
    image: '/uploads/premium_nan_khatai.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'Traditional Pakistani almond biscuits (Nan Khatai) baked with desi ghee and cardamom. Crispy on the outside, melt-in-your-mouth soft inside. Sold in boxes of 12 pieces.',
    price: 850,
    countInStock: 50,
    rating: 4.6,
    numReviews: 18,
    weight: 0.4,
    seoTags: ['nan khatai', 'Pakistani biscuits', 'traditional sweets', 'bakery', 'homemade cookies'],
    metaDescription: 'Traditional Nan Khatai biscuits made with desi ghee and almonds.',
  },
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Assorted Cookie Box',
    image: '/uploads/assorted_cookies.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'A delightful assortment of 20 freshly baked cookies including chocolate chip, oatmeal raisin, and butter cookies. Packaged in a beautiful gift box, perfect for gifting.',
    price: 1400,
    countInStock: 30,
    rating: 4.7,
    numReviews: 14,
    weight: 0.5,
    seoTags: ['cookies', 'assorted cookies', 'gift box', 'homemade', 'bakery'],
    metaDescription: 'Assorted homemade cookie gift box — 20 freshly baked cookies.',
  },
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Jumbo Choco Cooky',
    image: '/uploads/jumbo_choco_cooky.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'An oversized double-chocolate cookie loaded with chocolate chips and a gooey fudge center. Each cookie weighs 150g — a treat for true chocolate lovers.',
    price: 350,
    countInStock: 60,
    rating: 4.8,
    numReviews: 22,
    weight: 0.15,
    seoTags: ['choco cookie', 'jumbo cookie', 'chocolate', 'bakery', 'dessert'],
    metaDescription: 'Giant double-chocolate fudge cookie, 150g of pure indulgence.',
  },

  // ── Stitched Clothes ──────────────────────────────────────────────
  {
    user: sellerMap['ayesha.wardrobe@example.com'],
    name: 'Embroidered Mirror Kurti',
    image: '/uploads/embroidered_mirror_kurti.webp',
    brand: 'Ayesha Wardrobe',
    category: 'Stitched Clothes',
    description: 'Colorful hand-embroidered cotton Kurti with traditional mirror work. Available in sizes S, M, L, XL. Breathable cotton fabric, perfect for casual wear and family gatherings.',
    price: 4500,
    countInStock: 10,
    rating: 4.7,
    numReviews: 15,
    weight: 0.3,
    seoTags: ['kurti', 'embroidered', 'mirror work', 'Pakistani fashion', 'women clothing'],
    metaDescription: 'Handmade embroidered mirror kurti for women. Traditional Pakistani style.',
  },
  {
    user: sellerMap['ayesha.wardrobe@example.com'],
    name: 'Pashmina Floral Shawl',
    image: '/uploads/pashmina_floral_shawl.webp',
    brand: 'Ayesha Wardrobe',
    category: 'Stitched Clothes',
    description: 'Luxurious floral print Pashmina shawl, ultra-soft and warm. Dimensions: 200cm × 70cm. Ideal for winter evenings and formal occasions. Dry clean recommended.',
    price: 6500,
    countInStock: 7,
    rating: 4.9,
    numReviews: 9,
    weight: 0.4,
    seoTags: ['pashmina', 'shawl', 'floral', 'women fashion', 'winter wear'],
    metaDescription: 'Luxury pashmina floral shawl, soft and elegant for all occasions.',
  },
  {
    user: sellerMap['ayesha.wardrobe@example.com'],
    name: 'Summer White Dress',
    image: '/uploads/summer_white_dress.webp',
    brand: 'Ayesha Wardrobe',
    category: 'Stitched Clothes',
    description: 'Breezy summer white lawn dress with subtle embroidery at the neckline. Lightweight and comfortable for hot weather. Available in sizes S–XL.',
    price: 3200,
    countInStock: 12,
    rating: 4.6,
    numReviews: 11,
    weight: 0.25,
    seoTags: ['white dress', 'summer dress', 'lawn', 'women clothing', 'casual wear'],
    metaDescription: 'Handmade white summer lawn dress with embroidery. Light and comfortable.',
  },
  {
    user: sellerMap['ayesha.wardrobe@example.com'],
    name: 'Elegant Brown Dress',
    image: '/uploads/elegant_brown_dress.webp',
    brand: 'Ayesha Wardrobe',
    category: 'Stitched Clothes',
    description: 'Sophisticated brown chiffon dress with intricate gold thread work. Perfect for semi-formal events, dinners, and Eid celebrations. Available in sizes S–XL.',
    price: 7500,
    countInStock: 6,
    rating: 4.8,
    numReviews: 7,
    weight: 0.35,
    seoTags: ['brown dress', 'chiffon', 'formal dress', 'Eid wear', 'women fashion'],
    metaDescription: 'Elegant brown chiffon dress with gold thread embroidery. Semi-formal wear.',
  },
  {
    user: sellerMap['ayesha.wardrobe@example.com'],
    name: 'Casual Cotton Shirt',
    image: '/uploads/casual_cotton_shirt.webp',
    brand: 'Ayesha Wardrobe',
    category: 'Stitched Clothes',
    description: 'Comfortable casual cotton shirt with a relaxed fit. Available in multiple colors. Breathable 100% cotton fabric, machine washable. A wardrobe staple for everyday wear.',
    price: 1800,
    countInStock: 25,
    rating: 4.5,
    numReviews: 20,
    weight: 0.2,
    seoTags: ['cotton shirt', 'casual wear', 'women top', 'everyday wear', 'comfortable'],
    metaDescription: 'Casual 100% cotton shirt for women. Comfortable everyday wear.',
  },

  // ── Jewelry ───────────────────────────────────────────────────────
  {
    user: sellerMap['hira.jewels@example.com'],
    name: 'Royal Kundan Earrings',
    image: '/uploads/royal_kundan_earrings.webp',
    brand: 'Hira Jewels',
    category: 'Jewelry',
    description: 'Traditional Kundan earrings with gold-plated setting and semi-precious gemstones. Handcrafted by skilled artisans. Ideal for bridal and formal occasions. Comes in a premium gift box.',
    price: 12500,
    countInStock: 4,
    rating: 5,
    numReviews: 5,
    weight: 0.1,
    seoTags: ['kundan earrings', 'bridal jewelry', 'handmade jewelry', 'gold plated', 'Pakistani jewelry'],
    metaDescription: 'Handcrafted Royal Kundan earrings with gold plating. Bridal and formal wear.',
  },

  // ── Health & Nutrition ────────────────────────────────────────────
  {
    user: sellerMap['fatima.health@example.com'],
    name: 'Zinc Supplement Capsules',
    image: '/uploads/zinc_supplements.webp',
    brand: 'Fatima Health',
    category: 'Health & Nutrition',
    description: 'High-potency zinc supplement capsules to support immunity and skin health. 60 capsules per bottle, 25mg per serving. Made from natural zinc gluconate. No artificial additives.',
    price: 1200,
    countInStock: 40,
    rating: 4.4,
    numReviews: 16,
    weight: 0.2,
    seoTags: ['zinc', 'supplements', 'immunity', 'health', 'vitamins'],
    metaDescription: 'Natural zinc supplement capsules for immunity and skin health. 60 capsules.',
  },
  {
    user: sellerMap['fatima.health@example.com'],
    name: 'Organic Rolled Oats',
    image: '/uploads/organic_oats.webp',
    brand: 'Fatima Health',
    category: 'Health & Nutrition',
    description: 'Premium organic rolled oats, stone-milled and minimally processed. Rich in fiber and beta-glucan. Perfect for overnight oats, porridge, and healthy baking. 500g resealable pack.',
    price: 650,
    countInStock: 60,
    rating: 4.7,
    numReviews: 30,
    weight: 0.5,
    seoTags: ['oats', 'organic', 'healthy breakfast', 'fiber', 'nutrition'],
    metaDescription: 'Organic rolled oats, stone-milled and fiber-rich. 500g resealable pack.',
  },
  {
    user: sellerMap['fatima.health@example.com'],
    name: 'Healthy Smoothie Mix',
    image: '/uploads/healthy_smoothie_mix.webp',
    brand: 'Fatima Health',
    category: 'Health & Nutrition',
    description: 'All-natural smoothie blend with spinach, chia seeds, flaxseed, and dried berries. Just blend with milk or water for a quick nutritious breakfast. 300g per pack, no added sugar.',
    price: 950,
    countInStock: 35,
    rating: 4.6,
    numReviews: 13,
    weight: 0.3,
    seoTags: ['smoothie', 'healthy', 'chia seeds', 'breakfast', 'nutrition'],
    metaDescription: 'Natural smoothie mix with chia, flaxseed and berries. No added sugar.',
  },
  {
    user: sellerMap['fatima.health@example.com'],
    name: 'Artisan Coffee Blend',
    image: '/uploads/artisan_coffee_blend.webp',
    brand: 'Fatima Health',
    category: 'Health & Nutrition',
    description: 'Small-batch artisan coffee blend, slow-roasted for a rich and smooth flavor. Single-origin beans from Mansehra, Pakistan. Available in whole bean and ground options. 250g pack.',
    price: 1500,
    countInStock: 25,
    rating: 4.9,
    numReviews: 21,
    weight: 0.25,
    seoTags: ['coffee', 'artisan', 'Pakistani coffee', 'single origin', 'slow roasted'],
    metaDescription: 'Small-batch artisan coffee, slow-roasted single-origin beans from Mansehra.',
  },

  // ── Breakfast / Food ──────────────────────────────────────────────
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Gourmet Pancake Mix',
    image: '/uploads/gourmet_pancakes.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'Homemade gourmet pancake mix ready to cook. Just add egg and milk for fluffy golden pancakes. Made with whole wheat flour, vanilla, and a hint of cinnamon. 400g pack (makes ~16 pancakes).',
    price: 700,
    countInStock: 45,
    rating: 4.8,
    numReviews: 19,
    weight: 0.4,
    seoTags: ['pancake mix', 'breakfast', 'homemade', 'whole wheat', 'easy cooking'],
    metaDescription: 'Homemade gourmet pancake mix — whole wheat, vanilla, and cinnamon.',
  },
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Classic French Toast Mix',
    image: '/uploads/classic_french_toast.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'Pre-spiced French toast batter mix with vanilla and nutmeg. Just dip your bread slices and pan-fry. Makes a perfect weekend breakfast in under 10 minutes. 250g pack.',
    price: 550,
    countInStock: 40,
    rating: 4.5,
    numReviews: 10,
    weight: 0.25,
    seoTags: ['french toast', 'breakfast', 'easy recipe', 'homemade mix', 'vanilla'],
    metaDescription: 'Spiced French toast batter mix with vanilla and nutmeg. Ready in minutes.',
  },
  {
    user: sellerMap['zainab.bakery@example.com'],
    name: 'Creamy Rice Pudding',
    image: '/uploads/creamy_pudding.webp',
    brand: 'Zainab Bakery',
    category: 'Baked Goods',
    description: 'Traditional Pakistani-style creamy rice pudding (kheer) made with full-fat milk, basmati rice, cardamom, and topped with pistachios. Served chilled. 500ml jar.',
    price: 800,
    countInStock: 20,
    rating: 4.7,
    numReviews: 17,
    weight: 0.5,
    seoTags: ['kheer', 'pudding', 'rice pudding', 'Pakistani dessert', 'homemade sweets'],
    metaDescription: 'Creamy homemade Pakistani rice pudding (kheer) with cardamom and pistachios.',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Upsert sellers
    const sellerMap = {};
    for (const s of sellers) {
      let user = await User.findOne({ email: s.email });
      if (!user) {
        user = await User.create(s);
        console.log(`Created seller: ${s.name}`);
      } else {
        console.log(`Seller exists: ${s.name}`);
      }
      sellerMap[s.email] = user._id;
    }

    // Insert products (skip duplicates by name)
    const products = buildProducts(sellerMap);
    let added = 0, skipped = 0;
    for (const p of products) {
      const exists = await Product.findOne({ name: p.name });
      if (!exists) {
        await Product.create(p);
        console.log(`Added: ${p.name}`);
        added++;
      } else {
        console.log(`Skipped (exists): ${p.name}`);
        skipped++;
      }
    }

    console.log(`\nDone — ${added} products added, ${skipped} skipped.`);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
