import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import slugify from '../utils/slugify.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Optional for Google Auth users
    googleId: { type: String },
    resetPasswordOtp: { type: String },
    resetPasswordExpires: { type: Date },
    role: {
      type: String,
      enum: ['customer', 'seller', 'admin'],
      default: 'customer',
    },
    // Optional and required metadata fields
    phone: { type: String },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''] },
    birthday: { type: Date },
    language: { type: String, enum: ['Urdu', 'English', ''] },
    country: { type: String, default: 'Pakistan' },
    address: { type: String },
    paymentCards: { type: String },
    cart: { type: Array, default: [] },
    wishlist: { type: Array, default: [] },
    // Seller specific fields
    businessName: { type: String },
    skills: { type: [String] },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre('save', async function () {
  if (this.isModified('password') && this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name);
  }
});

const User = mongoose.model('User', userSchema);
export default User;
