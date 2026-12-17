import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import path from 'path';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const sellers = await User.find({ role: 'seller' });
  console.log(`Found ${sellers.length} sellers.`);
  for (const s of sellers) {
    const pCount = await Product.countDocuments({ user: s._id });
    console.log(`- ${s.name}: ${pCount} products`);
  }
  process.exit(0);
};

run();
