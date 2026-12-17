import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Product from '../models/Product.js';

// Load env vars
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const categories = ['Artisanal Crafts', 'Handmade Jewelry', 'Organic Skincare', 'Baked Goods', 'Home Decor', 'Traditional Clothing'];
const adjectives = ['Handcrafted', 'Organic', 'Premium', 'Artisan', 'Rustic', 'Elegant', 'Sustainable'];
const nouns = ['Necklace', 'Soap Set', 'Candle', 'Scarf', 'Pottery Bowl', 'Cookies', 'Tote Bag'];

const generateProducts = (userId, count) => {
  const products = [];
  for (let i = 0; i < count; i++) {
    const name = `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]} ${Math.floor(Math.random() * 100)}`;
    products.push({
      user: userId,
      name,
      image: '/uploads/placeholder.jpg',
      brand: 'SheMarket Artisan',
      category: categories[Math.floor(Math.random() * categories.length)],
      description: `This is a beautifully crafted ${name}. Made with love and care by our talented artisans.`,
      price: Math.floor(Math.random() * 5000) + 500,
      countInStock: Math.floor(Math.random() * 50),
      weight: 1.0,
      seoTags: [], // Empty for AI to fill
      metaDescription: '', // Empty for AI to fill
    });
  }
  return products;
};

const seedProducts = async () => {
  try {
    await connectDB();

    const sellers = await User.find({ role: 'seller' });
    if (sellers.length === 0) {
      console.log('No sellers found in the database. Please create a seller first.');
      process.exit();
    }

    let totalInserted = 0;

    for (const seller of sellers) {
      const numProducts = 6;
      const newProducts = generateProducts(seller._id, numProducts);
      
      const inserted = await Product.insertMany(newProducts);
      totalInserted += inserted.length;
      console.log(`Inserted ${inserted.length} products for seller ${seller.name}`);
    }

    console.log(`Successfully seeded a total of ${totalInserted} products!`);
    process.exit();
  } catch (error) {
    console.error(`Error with data import: ${error}`);
    process.exit(1);
  }
};

seedProducts();
