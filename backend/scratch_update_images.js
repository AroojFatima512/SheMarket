import mongoose from 'mongoose';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const __dirname = path.resolve();

const imageMap = {
  'Traditional Pottery Vase': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\pottery_vase_1779348189685.png',
  'Carved Wooden Box': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\wooden_box_1779348275857.png',
  'Embroidered Mirror Kurti': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\embroidered_kurti_1779348374606.png',
  'Pashmina Floral Shawl': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\floral_shawl_1779348495662.png',
  'Chocolate Fudge Cake': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\chocolate_cake_1779348661794.png',
  'Premium Nan Khatai': 'C:\\Users\\COMSATS\\.gemini\\antigravity\\brain\\7157a9bc-d791-4e1c-b127-d7b790d807e2\\nan_khatai_1779348680444.png',
  // For Kundan Earrings, we use the existing one but convert it to webp
  'Royal Kundan Earrings': path.join(__dirname, 'uploads', 'kundan_earrings.png')
};

const run = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    const products = await Product.find({});
    let updatedCount = 0;

    for (const p of products) {
      const sourceImage = imageMap[p.name];
      if (sourceImage && fs.existsSync(sourceImage)) {
        console.log(`Processing image for ${p.name}...`);
        // We will save it to backend/uploads/
        const filename = `${p._id}_optimized.webp`;
        const targetPath = path.join(__dirname, 'uploads', filename);

        await sharp(sourceImage)
          .webp({ quality: 80 })
          .toFile(targetPath);

        p.image = `/uploads/${filename}`;
        await p.save();
        console.log(`Updated ${p.name} with WebP image: ${p.image}`);
        updatedCount++;
      } else {
        console.log(`Source image not found for ${p.name} or not mapped. (${sourceImage})`);
      }
    }

    console.log(`Successfully updated ${updatedCount} products.`);
    process.exit();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

run();
