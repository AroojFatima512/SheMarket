import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected!');

    // Define Sellers with cities
    const sellersData = [
      {
        name: 'Sana Khiladi',
        email: 'sana.crafts@example.com',
        password: 'password123',
        role: 'seller',
        address: 'Model Town, Lahore',
        phone: '03001234567'
      },
      {
        name: 'Zainab Ahmed',
        email: 'zainab.bakery@example.com',
        password: 'password123',
        role: 'seller',
        address: 'Clifton, Karachi',
        phone: '03217654321'
      },
      {
        name: 'Ayesha Malik',
        email: 'ayesha.wardrobe@example.com',
        password: 'password123',
        role: 'seller',
        address: 'F-7, Islamabad',
        phone: '03339876543'
      },
      {
        name: 'Hira Khan',
        email: 'hira.jewels@example.com',
        password: 'password123',
        role: 'seller',
        address: 'Cantt, Multan',
        phone: '03450000000'
      }
    ];

    console.log('Creating Sellers...');
    const createdSellers = [];
    for (const s of sellersData) {
      const existing = await User.findOne({ email: s.email });
      if (!existing) {
        const user = await User.create(s);
        createdSellers.push(user);
        console.log(`Created Seller: ${s.name} in ${s.address}`);
      } else {
        createdSellers.push(existing);
        console.log(`Seller already exists: ${s.name}`);
      }
    }

    const [sana, zainab, ayesha, hira] = createdSellers;

    // Define Products
    const productsData = [
      {
        user: sana._id,
        name: 'Traditional Pottery Vase',
        image: '/uploads/pottery_vase.png',
        brand: 'Sana Crafts',
        category: 'Handmade Crafts',
        description: 'A beautiful handmade ceramic pottery vase with traditional Pakistani patterns, high quality product photography on a clean white background.',
        price: 2500,
        countInStock: 5,
        rating: 4.8,
        numReviews: 12
      },
      {
        user: sana._id,
        name: 'Carved Wooden Box',
        image: '/uploads/wooden_box.png',
        brand: 'Sana Crafts',
        category: 'Handmade Crafts',
        description: 'A hand-carved wooden jewelry box with intricate floral designs, luxury artisan product photography.',
        price: 3800,
        countInStock: 3,
        rating: 5,
        numReviews: 8
      },
      {
        user: ayesha._id,
        name: 'Embroidered Mirror Kurti',
        image: '/uploads/kurti.png',
        brand: 'Ayesha Wardrobe',
        category: 'Stitched Clothes',
        description: 'A colorful hand-embroidered cotton Kurti for women with traditional mirror work, fashion photography on a white background.',
        price: 4500,
        countInStock: 10,
        rating: 4.7,
        numReviews: 15
      },
      {
        user: ayesha._id,
        name: 'Pashmina Floral Shawl',
        image: '/uploads/shawl.png',
        brand: 'Ayesha Wardrobe',
        category: 'Stitched Clothes',
        description: 'A luxurious floral print pashmina shawl from Pakistan, elegant and soft, product shot on a plain background.',
        price: 6500,
        countInStock: 7,
        rating: 4.9,
        numReviews: 9
      },
      {
        user: zainab._id,
        name: 'Chocolate Fudge Cake',
        image: '/uploads/chocolate_cake.png',
        brand: 'Zainab Bakery',
        category: 'Baked Goods',
        description: 'A rich homemade chocolate fudge cake with ganache topping, delicious bakery product photography on a marble surface.',
        price: 2200,
        countInStock: 100,
        rating: 5,
        numReviews: 25
      },
      {
        user: zainab._id,
        name: 'Premium Nan Khatai',
        image: '/uploads/nan_khatai.png',
        brand: 'Zainab Bakery',
        category: 'Baked Goods',
        description: 'Traditional Pakistani almond biscuits (Nan Khatai) on a rustic wooden plate, warm bakery product photography.',
        price: 850,
        countInStock: 50,
        rating: 4.6,
        numReviews: 18
      },
      {
        user: hira._id,
        name: 'Royal Kundan Earrings',
        image: '/uploads/kundan_earrings.png',
        brand: 'Hira Jewels',
        category: 'Jewelry',
        description: 'Pair of traditional Kundan earrings with gold and gemstones, ethnic bridal jewelry photography on a dark velvet background.',
        price: 12500,
        countInStock: 2,
        rating: 5,
        numReviews: 5
      }
    ];

    console.log('Adding Products...');
    for (const p of productsData) {
      const existing = await Product.findOne({ name: p.name, user: p.user });
      if (!existing) {
        await Product.create(p);
        console.log(`Added Product: ${p.name}`);
      } else {
        console.log(`Product already exists: ${p.name}`);
      }
    }

    console.log('Seeding completed successfully!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
