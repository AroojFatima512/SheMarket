import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import User from './models/User.js';
import Category from './models/Category.js';
import slugify from './utils/slugify.js';

dotenv.config();

const migrateSlugs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {});
    console.log('MongoDB Connected for migration');

    const products = await Product.find({});
    for (const product of products) {
      product.slug = slugify(product.name) + '-' + product._id.toString().substring(18, 24); // Append partial ID to ensure uniqueness for existing duplicates if any
      await product.save();
    }
    console.log(`Migrated ${products.length} products`);

    const users = await User.find({});
    for (const user of users) {
      if (user.role === 'seller' || user.role === 'admin') {
         user.slug = slugify(user.name) + '-' + user._id.toString().substring(18, 24);
         await user.save();
      }
    }
    console.log(`Migrated users`);

    const categories = await Category.find({});
    for (const category of categories) {
      category.slug = slugify(category.name);
      await category.save();
    }
    console.log(`Migrated ${categories.length} categories`);

    console.log('Migration Complete');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrateSlugs();
