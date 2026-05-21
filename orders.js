import express from 'express';
import { Order, Product } from '../models/schemas.js';

const router = express.Router();

// Create order (Buyer checkout)
router.post('/', async (req, res) => {
  try {
    const { userId, items, total, shippingAddress } = req.body;

    if (!userId || !items || !items.length || !total) {
      return res.status(400).json({ message: 'Missing order information' });
    }

    // Process product stock deductions
    for (const item of items) {
      const prod = await Product.findById(item.productId);
      if (prod) {
        const currentStock = prod.stock || 0;
        const newStock = Math.max(0, currentStock - item.quantity);
        await Product.findByIdAndUpdate(item.productId, { stock: newStock });
      }
    }

    const newOrder = await Order.create({
      userId,
      items,
      total: parseFloat(total),
      status: 'Pending',
      shippingAddress: shippingAddress || {
        fullName: 'Jane Doe',
        address: '123 Silicon Boulevard',
        city: 'Metropolis',
        postalCode: '90210',
        country: 'United States'
      }
    });

    res.status(201).json(newOrder);
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Failed to process checkout and place order' });
  }
});

// Get orders (Filterable by userId or sellerId)
router.get('/', async (req, res) => {
  try {
    const { userId, sellerId } = req.query;
    let orders = await Order.find();

    // Sort newest first
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (userId) {
      orders = orders.filter(o => String(o.userId) === String(userId));
    } else if (sellerId) {
      // Return orders containing products created by this seller
      // For each order, filter down the items to only this seller's products
      // so the seller only sees their analytics/revenue details!
      const sellerFilteredOrders = [];

      for (const order of orders) {
        const sellerItems = [];
        let sellerTotal = 0;

        for (const item of order.items) {
          const prod = await Product.findById(item.productId);
          if (prod && String(prod.sellerId) === String(sellerId)) {
            sellerItems.push(item);
            sellerTotal += item.price * item.quantity;
          }
        }

        if (sellerItems.length > 0) {
          // Clone the order and set items to only what belongs to this seller
          sellerFilteredOrders.push({
            ...order,
            items: sellerItems,
            total: sellerTotal, // Seller-specific order total
            originalTotal: order.total // Keep reference
          });
        }
      }
      return res.json(sellerFilteredOrders);
    }

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Error retrieving orders' });
  }
});

// Update order status (Seller fulfillment)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: 'Status field is required' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, { status });
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Error updating order status' });
  }
});

export default router;
