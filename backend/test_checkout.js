import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import Order from './models/Order.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

async function testCheckout() {
    try {
        // 1. Find the cookies product and set stock to 10
        const product = await Product.findById('69d6a2bbb75be05884d0d37a');
        product.countInStock = 10;
        product.weight = 2.5; // 2.5 kg
        await product.save();
        console.log(`Initial stock: ${product.countInStock}, weight: ${product.weight}`);

        // 2. Mock Order creation logic from orderController
        const orderItems = [{
            name: product.name,
            qty: 2, // Ordering 2 cookies
            image: product.image,
            price: product.price,
            product: product._id
        }];
        const shippingAddress = { city: 'Karachi', address: '123 Test St', postalCode: '12345', country: 'PK' };
        
        let totalWeight = 0;
        let computedItemsPrice = 0;
        for (const item of orderItems) {
            const p = await Product.findById(item.product);
            if (p.countInStock < item.qty) throw new Error("Insufficient stock");
            totalWeight += (p.weight || 1.0) * item.qty;
            computedItemsPrice += p.price * item.qty;
        }

        const baseCost = 100;
        const weightCost = totalWeight * 50;
        let distanceCost = 200;
        const cityLower = shippingAddress.city.toLowerCase();
        if (cityLower.includes('lahore')) distanceCost = 0;
        else if (cityLower.includes('karachi')) distanceCost = 100;
        
        const computedShippingPrice = baseCost + weightCost + distanceCost;
        // base (100) + weight (2 * 2.5 * 50 = 250) + distance (100) = 450
        console.log(`Expected shipping price: 450. Computed: ${computedShippingPrice}`);

        // Decrement stock
        for (const item of orderItems) {
            const p = await Product.findById(item.product);
            p.countInStock -= item.qty;
            await p.save();
        }

        const productAfter = await Product.findById('69d6a2bbb75be05884d0d37a');
        console.log(`Final stock: ${productAfter.countInStock} (Expected: 8)`);

    } catch (e) {
        console.error("Test failed", e);
    } finally {
        mongoose.connection.close();
    }
}
testCheckout();
