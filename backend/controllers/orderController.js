import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { calculateDistanceCost } from '../utils/distanceCalc.js';
import { io } from '../server.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice } = req.body;

  if (orderItems && orderItems.length === 0) {
    res.status(400).json({ message: 'No order items' });
    return;
  }

  try {
    let totalWeight = 0;
    let computedItemsPrice = 0;

    // Validate stock BEFORE creating the order
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found for item: ${item.name}` });
      }
      if (product.countInStock < item.qty) {
        return res.status(400).json({ message: `Insufficient stock for product: ${product.name}` });
      }
      totalWeight += (product.weight || 1.0) * item.qty;
      computedItemsPrice += product.price * item.qty;
    }

    // Dynamic Delivery Charge Calculation
    // Base Cost (Rs 100) + Weight Cost (Total Weight * Rs 50) + Distance Cost
    const baseCost = 100;
    const weightCost = totalWeight * 50;
    
    // Use dynamic haversine formula distance calculation
    const distanceCost = calculateDistanceCost(shippingAddress?.city);

    const computedShippingPrice = baseCost + weightCost + distanceCost;
    const computedTotalPrice = computedItemsPrice + computedShippingPrice + (taxPrice || 0);

    const order = new Order({
      orderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice: computedItemsPrice,
      taxPrice: taxPrice || 0,
      shippingPrice: computedShippingPrice,
      totalPrice: computedTotalPrice,
    });

    const createdOrder = await order.save();
    
    // Decrement inventory stock
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.countInStock -= item.qty;
        await product.save();
      }
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: 'Order creation failed', error: error.message });
  }
};

// @desc    Get logged in customer orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed fetching orders', error: error.message });
  }
};

// @desc    Get orders for seller's products
// @route   GET /api/orders/seller
// @access  Private/Seller
export const getSellerOrders = async (req, res) => {
  try {
    // Find all products created by this seller
    const sellerProducts = await Product.find({ user: req.user._id });
    const productIds = sellerProducts.map(p => p._id.toString());
    
    // Find orders that contain any of the seller's products
    const orders = await Order.find({ 'orderItems.product': { $in: productIds } }).sort({ createdAt: -1 });
    
    // Filter the order items to ONLY include the seller's products
    const filteredOrders = orders.map(order => {
      const filteredItems = order.orderItems.filter(item => 
        productIds.includes(item.product.toString())
      );
      
      const sellerTotal = filteredItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
      
      return {
        ...order.toObject(),
        orderItems: filteredItems,
        sellerTotal
      };
    });

    res.json(filteredOrders);
  } catch (error) {
    res.status(500).json({ message: 'Failed fetching seller orders', error: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Seller/Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = req.body.status || order.status;
      
      if (req.body.status === 'delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
      }

      const updatedOrder = await order.save();

      // Emit real-time WebSocket update to the customer
      io.to(order.user.toString()).emit('orderStatusUpdated', updatedOrder);

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order status', error: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders/all
// @access  Private/Admin
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'name email role').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed fetching all orders', error: error.message });
  }
};

// @desc    Auto fulfill all pending orders
// @route   POST /api/orders/auto-fulfill
// @access  Private/Admin
export const autoFulfillOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 
      $or: [
        { status: 'pending' },
        { isDelivered: false }
      ]
    });
    
    if (orders.length === 0) {
      return res.json({ message: 'No pending orders found to fulfill.', updatedCount: 0 });
    }

    let updatedCount = 0;
    for (const order of orders) {
      order.status = 'delivered';
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      await order.save();
      updatedCount++;
    }

    res.json({ message: `Successfully fulfilled ${updatedCount} pending orders!`, updatedCount });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
