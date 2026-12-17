import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();

const unsplashImages = [
  'https://images.unsplash.com/photo-1611078489935-0cb964de46d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80.webp',
  'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80.webp',
  'https://images.unsplash.com/photo-1506806732259-39c2d0268443?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80.webp',
  'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80.webp',
  'https://images.unsplash.com/photo-1533038590840-1c79ee898b36?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80.webp'
];

const newSellersData = [
  { name: 'Khadija Craftworks', email: 'khadija@example.com', password: 'password123' },
  { name: 'Fatima Weaves', email: 'fatima@example.com', password: 'password123' },
  { name: 'Ayesha Pottery', email: 'ayesha.pottery@example.com', password: 'password123' },
  { name: 'Zahra Textiles', email: 'zahra@example.com', password: 'password123' },
  { name: 'Maryam Decor', email: 'maryam@example.com', password: 'password123' }
];

const categories = ['Artisanal Crafts', 'Handmade Jewelry', 'Organic Skincare', 'Baked Goods', 'Home Decor', 'Traditional Clothing'];
const adjectives = ['Handcrafted', 'Organic', 'Premium', 'Artisan', 'Rustic', 'Elegant', 'Sustainable', 'Vintage'];
const nouns = ['Necklace', 'Soap Set', 'Candle', 'Scarf', 'Pottery Bowl', 'Earrings', 'Tote Bag', 'Bracelet'];

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecom_project');
    console.log('Connected to DB');

    // 1. Fix existing products (add images and meta tags if missing)
    const existingProducts = await Product.find({});
    for (const p of existingProducts) {
      if (!p.image || !p.image.startsWith('http')) {
        p.image = unsplashImages[Math.floor(Math.random() * unsplashImages.length)];
      }
      if (!p.metaDescription || p.metaDescription.length < 5) {
        p.metaDescription = `Buy premium ${p.name} handcrafted by skilled artisans. High quality and authentic.`;
      }
      if (!p.seoTags || p.seoTags.length === 0) {
        p.seoTags = [p.category || 'artisan', 'handcrafted', 'premium'];
      }
      await p.save();
    }
    console.log(`Updated images and SEO for ${existingProducts.length} existing products.`);

    // 2. Add 5 new sellers
    let addedProductsCount = 0;
    
    for (const sData of newSellersData) {
      // Create seller
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(sData.password, salt);
      
      let user = await User.findOne({ email: sData.email });
      if (!user) {
        user = await User.create({
          name: sData.name,
          email: sData.email,
          password: hashedPassword,
          role: 'seller'
        });
      }

      // Generate exactly 7 products for this seller
      const productsToInsert = [];
      for (let i = 0; i < 7; i++) {
        const name = `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]}`;
        const cat = categories[Math.floor(Math.random() * categories.length)];
        
        productsToInsert.push({
          user: user._id,
          name: name,
          image: unsplashImages[Math.floor(Math.random() * unsplashImages.length)],
          brand: sData.name,
          category: cat,
          description: `Experience the finest craftsmanship with this ${name}. Each piece is uniquely designed to add elegance and authenticity to your collection.`,
          price: Math.floor(Math.random() * 8000) + 1000,
          countInStock: Math.floor(Math.random() * 40) + 10, // Healthy stock
          weight: 1.5,
          metaDescription: `Discover our exclusive ${name} from ${sData.name}. Perfect for gifts or personal use. Authentic, high-quality, and handmade.`,
          seoTags: [cat, 'handmade', 'artisan', 'exclusive', sData.name.split(' ')[0].toLowerCase()]
        });
      }
      
      await Product.insertMany(productsToInsert);
      addedProductsCount += productsToInsert.length;
      console.log(`Created seller ${sData.name} and added 7 products.`);
    }

    console.log(`Successfully added 5 sellers and ${addedProductsCount} new products!`);
    process.exit(0);
  } catch (err) {
    console.error('Script Error:', err);
    process.exit(1);
  }
};

run();
