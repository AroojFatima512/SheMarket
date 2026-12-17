import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();
mongoose.connect(process.env.MONGO_URI);

async function testSync() {
    try {
        let user = await User.findOne({ email: 'admin3@gmail.com' });
        if (!user) user = new User({ name: 'Admin3', email: 'admin3@gmail.com', password: '123' });
        
        user.name = "Arooj Fatima";
        user.phone = "03351472482";
        user.gender = "Female";
        user.birthday = null; // simulate '' being converted to null
        user.language = "English";
        user.country = "Pakistan";
        user.address = "";

        await user.save();
        console.log("Save successful!");
    } catch (e) {
        console.error("Mongoose Error:", e.message);
    } finally {
        mongoose.connection.close();
    }
}
testSync();
