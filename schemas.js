import mongoose from 'mongoose';
import { DatabaseModel } from '../config/db.js';

// --- MONGOOSE SCHEMAS ---

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['buyer', 'seller'], default: 'buyer' }
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  rating: { type: Number, default: 5.0 },
  image: { type: String, default: '' },
  category: { type: String, required: true },
  sellerId: { type: String, required: true },
  stock: { type: Number, default: 10 }
}, { timestamps: true });

const OrderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: [{
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    image: { type: String }
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending' },
  shippingAddress: {
    fullName: { type: String },
    address: { type: String },
    city: { type: String },
    postalCode: { type: String },
    country: { type: String }
  }
}, { timestamps: true });

const ReviewSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  userId: { type: String, required: true },
  username: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true }
}, { timestamps: true });

// --- REGISTER MODELS IN MONGOOSE ---
const MongoUser = mongoose.models.User || mongoose.model('User', UserSchema);
const MongoProduct = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const MongoOrder = mongoose.models.Order || mongoose.model('Order', OrderSchema);
const MongoReview = mongoose.models.Review || mongoose.model('Review', ReviewSchema);

// --- EXPORT UNIFIED WRAPPED MODELS ---
export const User = new DatabaseModel('users', UserSchema, MongoUser);
export const Product = new DatabaseModel('products', ProductSchema, MongoProduct);
export const Order = new DatabaseModel('orders', OrderSchema, MongoOrder);
export const Review = new DatabaseModel('reviews', ReviewSchema, MongoReview);
