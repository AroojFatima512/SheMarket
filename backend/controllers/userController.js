import User from '../models/User.js';
import Product from '../models/Product.js';
import generateToken from '../utils/generateToken.js';

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
export const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        gender: user.gender,
        birthday: user.birthday,
        language: user.language,
        country: user.country,
        address: user.address,
        phone: user.phone,
        paymentCards: user.paymentCards,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, role, gender, language, birthday, phone } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'customer',
      gender,
      language,
      birthday,
      phone
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        gender: user.gender,
        language: user.language,
        birthday: user.birthday,
        phone: user.phone,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
// @desc    Get all sellers with their products
// @route   GET /api/users/sellers
// @access  Public
export const getSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller' }).select('-password');
    const sellersWithProducts = [];

    for (const seller of sellers) {
      const products = await Product.find({ user: seller._id }).limit(3);
      sellersWithProducts.push({
        _id: seller._id,
        name: seller.name,
        email: seller.email,
        products,
      });
    }

    res.json(sellersWithProducts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sellers' });
  }
};
// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
// NOTE: Will need auth middleware for this
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        gender: user.gender,
        birthday: user.birthday,
        language: user.language,
        country: user.country,
        address: user.address,
        phone: user.phone,
        paymentCards: user.paymentCards,
        cart: user.cart,
        wishlist: user.wishlist,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (user._id.toString() === req.user._id.toString()) {
        res.status(400).json({ message: 'Cannot delete your own account' });
        return;
      }
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Sync user cart and wishlist
// @route   PUT /api/users/profile/sync
// @access  Private
export const syncUserData = async (req, res) => {
  const { cartItems, wishlistItems, profileDetails } = req.body;
  
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      if (cartItems !== undefined) user.cart = cartItems;
      if (wishlistItems !== undefined) user.wishlist = wishlistItems;
      
      if (profileDetails) {
        if (profileDetails.name !== undefined) user.name = profileDetails.name;
        if (profileDetails.email !== undefined) user.email = profileDetails.email;
        if (profileDetails.phone !== undefined) user.phone = profileDetails.phone;
        if (profileDetails.address !== undefined) user.address = profileDetails.address;
        if (profileDetails.paymentCards !== undefined) user.paymentCards = profileDetails.paymentCards;
        if (profileDetails.gender !== undefined) user.gender = profileDetails.gender;
        if (profileDetails.birthday !== undefined) user.birthday = profileDetails.birthday === '' ? null : profileDetails.birthday;
        if (profileDetails.language !== undefined) user.language = profileDetails.language;
        if (profileDetails.country !== undefined) user.country = profileDetails.country;
      }
      
      const updatedUser = await user.save();
      res.json({
        message: 'Sync successful',
        cart: updatedUser.cart,
        wishlist: updatedUser.wishlist
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error("DEBUG SYNC ERROR:", error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

import { OAuth2Client } from 'google-auth-library';
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @desc    Auth user via Google
// @route   POST /api/users/auth/google
// @access  Public
export const googleAuth = async (req, res) => {
  const { token } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ email });

    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }
    } else {
      user = await User.create({
        name,
        email,
        googleId,
        role: 'customer',
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid Google Token' });
  }
};

import sendEmail from '../utils/sendEmail.js';

// @desc    Forgot password (Generate OTP)
// @route   POST /api/users/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No user found with this email' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    const message = `Your password reset OTP is: ${otp}\n\nThis OTP is valid for 10 minutes.`;

    await sendEmail({
      email: user.email,
      subject: 'Password Reset OTP',
      message,
    });

    res.json({ message: 'OTP sent to email' });
  } catch (error) {
    res.status(500).json({ message: 'Error sending email' });
  }
};

// @desc    Reset password using OTP
// @route   POST /api/users/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.resetPasswordOtp !== otp || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.password = newPassword;
    user.resetPasswordOtp = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
