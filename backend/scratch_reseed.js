import mongoose from 'mongoose';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import User from './models/User.js';

dotenv.config();

const __dirname = path.resolve();

const imagePaths = {
  // AI Images (7)
  'Traditional Pottery Vase': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\pottery_vase_1779348189685.png',
  'Carved Wooden Box': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\wooden_box_1779348275857.png',
  'Embroidered Mirror Kurti': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\embroidered_kurti_1779348374606.png',
  'Pashmina Floral Shawl': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\floral_shawl_1779348495662.png',
  'Chocolate Fudge Cake': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\chocolate_cake_1779348661794.png',
  'Premium Nan Khatai': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\nan_khatai_1779348680444.png',
  'Royal Kundan Earrings': path.join(__dirname, 'uploads', 'kundan_earrings.png'),
  
  // Pics Folder (13)
  'Gourmet Pancakes': 'd:\\FYP 1\\EDM project\\Pics\\pancakes.png',
  'Classic French Toast': 'd:\\FYP 1\\EDM project\\Pics\\frenchToast.png',
  'Creamy Pudding': 'd:\\FYP 1\\EDM project\\Pics\\pudding.png',
  'Elegant Brown Dress': 'd:\\FYP 1\\EDM project\\Pics\\browndress.png',
  'Summer White Dress': 'd:\\FYP 1\\EDM project\\Pics\\whitedress.png',
  'Casual Cotton Shirt': 'd:\\FYP 1\\EDM project\\Pics\\shirt.png',
  'Strawberry Cake': 'd:\\FYP 1\\EDM project\\Pics\\cake.png',
  'Assorted Cookies': 'd:\\FYP 1\\EDM project\\Pics\\cookies.png',
  'Jumbo Choco Cooky': 'd:\\FYP 1\\EDM project\\Pics\\cooky.png',
  'Zinc Supplements': 'd:\\FYP 1\\EDM project\\Pics\\zinc.png',
  'Organic Oats': 'd:\\FYP 1\\EDM project\\Pics\\oats.png',
  'Artisan Coffee Blend': 'd:\\FYP 1\\EDM project\\Pics\\coffee.png',
  'Healthy Smoothie Mix': 'd:\\FYP 1\\EDM project\\Pics\\smoothie.png'
};

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    console.log('Clearing old products...');
    await Product.deleteMany({});

    // We need sellers
    const sellers = await User.find({ role: 'seller' });
    if (sellers.length === 0) {
      console.error('No sellers found! Cannot create products.');
      process.exit(1);
    }

    const sana = sellers.find(s => s.name === 'Sana Khiladi') || sellers[0];
    const ayesha = sellers.find(s => s.name === 'Ayesha Malik') || sellers[0];
    const zainab = sellers.find(s => s.name === 'Zainab Ahmed') || sellers[0];
    const hira = sellers.find(s => s.name === 'Hira Khan') || sellers[0];

    const productsData = [
      // Sana Crafts & Cafe (5 items)
      { user: sana._id, name: 'Traditional Pottery Vase', brand: 'Sana Crafts', category: 'Handmade Crafts', description: 'A beautiful handmade ceramic pottery vase with traditional Pakistani patterns, high quality product photography on a clean white background.', price: 2500, countInStock: 15, rating: 4.8, numReviews: 12 },
      { user: sana._id, name: 'Carved Wooden Box', brand: 'Sana Crafts', category: 'Handmade Crafts', description: 'A hand-carved wooden jewelry box with intricate floral designs, luxury artisan product photography.', price: 3800, countInStock: 8, rating: 5, numReviews: 8 },
      { user: sana._id, name: 'Gourmet Pancakes', brand: 'Sana Cafe', category: 'Baked Goods', description: 'Delicious gourmet pancakes with fresh toppings, perfect for a luxurious breakfast.', price: 1200, countInStock: 50, rating: 4.5, numReviews: 22 },
      { user: sana._id, name: 'Classic French Toast', brand: 'Sana Cafe', category: 'Baked Goods', description: 'Classic French toast dusted with powdered sugar and berries.', price: 900, countInStock: 40, rating: 4.7, numReviews: 15 },
      { user: sana._id, name: 'Creamy Pudding', brand: 'Sana Cafe', category: 'Baked Goods', description: 'A rich and creamy homemade pudding dessert.', price: 650, countInStock: 30, rating: 4.9, numReviews: 31 },

      // Ayesha Wardrobe (5 items)
      { user: ayesha._id, name: 'Embroidered Mirror Kurti', brand: 'Ayesha Wardrobe', category: 'Stitched Clothes', description: 'A colorful hand-embroidered cotton Kurti for women with traditional mirror work, fashion photography on a white background.', price: 4500, countInStock: 10, rating: 4.7, numReviews: 15 },
      { user: ayesha._id, name: 'Pashmina Floral Shawl', brand: 'Ayesha Wardrobe', category: 'Stitched Clothes', description: 'A luxurious floral print pashmina shawl from Pakistan, elegant and soft, product shot on a plain background.', price: 6500, countInStock: 7, rating: 4.9, numReviews: 9 },
      { user: ayesha._id, name: 'Elegant Brown Dress', brand: 'Ayesha Wardrobe', category: 'Stitched Clothes', description: 'A stunning and elegant brown stitched dress suitable for formal occasions.', price: 5500, countInStock: 12, rating: 4.6, numReviews: 11 },
      { user: ayesha._id, name: 'Summer White Dress', brand: 'Ayesha Wardrobe', category: 'Stitched Clothes', description: 'A light, breathable summer white dress perfect for daytime outings.', price: 4200, countInStock: 20, rating: 4.8, numReviews: 24 },
      { user: ayesha._id, name: 'Casual Cotton Shirt', brand: 'Ayesha Wardrobe', category: 'Stitched Clothes', description: 'A comfortable, casual cotton shirt for daily wear.', price: 2800, countInStock: 25, rating: 4.4, numReviews: 18 },

      // Zainab Bakery (5 items)
      { user: zainab._id, name: 'Chocolate Fudge Cake', brand: 'Zainab Bakery', category: 'Baked Goods', description: 'A rich homemade chocolate fudge cake with ganache topping, delicious bakery product photography on a marble surface.', price: 2200, countInStock: 100, rating: 5, numReviews: 25 },
      { user: zainab._id, name: 'Premium Nan Khatai', brand: 'Zainab Bakery', category: 'Baked Goods', description: 'Traditional Pakistani almond biscuits (Nan Khatai) on a rustic wooden plate, warm bakery product photography.', price: 850, countInStock: 50, rating: 4.6, numReviews: 18 },
      { user: zainab._id, name: 'Strawberry Cake', brand: 'Zainab Bakery', category: 'Baked Goods', description: 'A freshly baked strawberry cake loaded with fresh fruit and cream.', price: 2400, countInStock: 15, rating: 4.8, numReviews: 42 },
      { user: zainab._id, name: 'Assorted Cookies', brand: 'Zainab Bakery', category: 'Baked Goods', description: 'A delightful box of freshly baked assorted cookies.', price: 1100, countInStock: 40, rating: 4.7, numReviews: 29 },
      { user: zainab._id, name: 'Jumbo Choco Cooky', brand: 'Zainab Bakery', category: 'Baked Goods', description: 'A giant chocolate chip cookie baked to perfection.', price: 400, countInStock: 80, rating: 4.9, numReviews: 55 },

      // Hira Essentials (5 items)
      { user: hira._id, name: 'Royal Kundan Earrings', brand: 'Hira Essentials', category: 'Jewelry', description: 'Pair of traditional Kundan earrings with gold and gemstones, ethnic bridal jewelry photography on a dark velvet background.', price: 12500, countInStock: 4, rating: 5, numReviews: 5 },
      { user: hira._id, name: 'Zinc Supplements', brand: 'Hira Essentials', category: 'Handmade Crafts', description: 'Premium zinc supplements for a healthy lifestyle.', price: 1500, countInStock: 200, rating: 4.5, numReviews: 80 },
      { user: hira._id, name: 'Organic Oats', brand: 'Hira Essentials', category: 'Handmade Crafts', description: 'Locally sourced, 100% organic rolled oats.', price: 850, countInStock: 150, rating: 4.8, numReviews: 120 },
      { user: hira._id, name: 'Artisan Coffee Blend', brand: 'Hira Essentials', category: 'Handmade Crafts', description: 'A rich and aromatic artisan coffee blend made from premium beans.', price: 1800, countInStock: 60, rating: 4.9, numReviews: 210 },
      { user: hira._id, name: 'Healthy Smoothie Mix', brand: 'Hira Essentials', category: 'Handmade Crafts', description: 'A nutritious smoothie mix for an instant energy boost.', price: 1300, countInStock: 85, rating: 4.6, numReviews: 45 }
    ];

    console.log('Processing images and creating products...');
    for (const p of productsData) {
      const sourceImage = imagePaths[p.name];
      if (sourceImage && fs.existsSync(sourceImage)) {
        const webpFilename = `${p.name.replace(/\s+/g, '_').toLowerCase()}.webp`;
        const targetPath = path.join(__dirname, 'uploads', webpFilename);
        
        await sharp(sourceImage)
          .webp({ quality: 80 })
          .toFile(targetPath);
          
        p.image = `/uploads/${webpFilename}`;
      } else {
        p.image = `/uploads/placeholder.webp`;
        console.warn(`Warning: Image for ${p.name} not found at ${sourceImage}`);
      }
      
      const newProduct = await Product.create(p);
      console.log(`Created: ${newProduct.name} with WebP Image.`);
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

run();
