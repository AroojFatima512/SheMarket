import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    const sellers = await User.find({ role: 'seller' });
    const allProducts = await Product.find({});
    
    if (allProducts.length === 0) {
      console.log('No base products to clone from.');
      process.exit(1);
    }

    console.log(`Checking ${sellers.length} sellers...`);

    for (const seller of sellers) {
      const sellerProducts = await Product.find({ user: seller._id });
      
      if (sellerProducts.length < 5) {
        const needed = 5 - sellerProducts.length;
        console.log(`${seller.name} needs ${needed} more products.`);
        
        // Pick random products from the catalog to clone
        for (let i = 0; i < needed; i++) {
          const randomBaseProduct = allProducts[Math.floor(Math.random() * allProducts.length)];
          const uniq = Math.random().toString(36).substring(2, 6);
          const newProductData = {
            user: seller._id,
            name: `${randomBaseProduct.name} by ${seller.name} ${uniq}`,
            brand: `${seller.name}'s Brand`,
            category: randomBaseProduct.category,
            description: randomBaseProduct.description,
            price: randomBaseProduct.price,
            countInStock: randomBaseProduct.countInStock,
            rating: randomBaseProduct.rating,
            numReviews: randomBaseProduct.numReviews,
            image: randomBaseProduct.image, // Reuse the optimized WebP image
          };
          
          await Product.create(newProductData);
          console.log(`Created cloned product for ${seller.name}`);
        }
      } else {
        console.log(`${seller.name} already has ${sellerProducts.length} products.`);
      }
    }

    console.log('Finished populating missing products!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
