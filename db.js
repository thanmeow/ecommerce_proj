import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Fallback JSON filepath
const JSON_DB_PATH = path.join(__dirname, '..', 'data.json');

// Memory store for fallback mode
let fallbackData = {
  users: [],
  products: [
    {
      id: "p1",
      name: "Nebula Sound X1",
      description: "Immersive wireless headphones with high-fidelity sound, active noise-cancellation (ANC), and 40-hour premium battery life.",
      price: 189.99,
      discount: 15,
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      category: "Electronics",
      sellerId: "seller1",
      stock: 45
    },
    {
      id: "p2",
      name: "Aether Chronograph",
      description: "Sophisticated smartwatch featuring a high-contrast AMOLED display, detailed health analytics, and multi-day battery tracking.",
      price: 249.50,
      discount: 10,
      rating: 4.6,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      category: "Accessories",
      sellerId: "seller1",
      stock: 30
    },
    {
      id: "p3",
      name: "Oasis Ergonomic Chair",
      description: "Premium workplace comfort designed with dynamic lumbar support, breathable mesh, and customizable adjustments for long working hours.",
      price: 349.99,
      discount: 20,
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      category: "Furniture",
      sellerId: "seller1",
      stock: 12
    },
    {
      id: "p4",
      name: "Spectra Mechanical Keyboard",
      description: "Ultralight tactile keyboard featuring pre-lubed mechanical switches, custom keycaps, and brilliant dynamic RGB illumination.",
      price: 119.99,
      discount: 5,
      rating: 4.5,
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      category: "Electronics",
      sellerId: "seller1",
      stock: 25
    },
    {
      id: "p5",
      name: "HydroFlask Elite 1L",
      description: "Double-walled vacuum insulated stainless steel water bottle. Keeps beverages ice-cold up to 24 hours or steaming hot up to 12.",
      price: 39.99,
      discount: 0,
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      category: "Fitness",
      sellerId: "seller1",
      stock: 80
    }
  ],
  orders: [],
  reviews: [
    {
      id: "r1",
      productId: "p1",
      userId: "buyer1",
      username: "Sarah Jenkins",
      rating: 5,
      comment: "Absolutely outstanding soundstage. ANC isolates perfectly in a busy office environment!",
      createdAt: new Date().toISOString()
    },
    {
      id: "r2",
      productId: "p1",
      userId: "buyer2",
      username: "David Chen",
      rating: 4,
      comment: "Super comfortable for hours, high-quality build, but the bass feels slightly elevated.",
      createdAt: new Date().toISOString()
    },
    {
      id: "r3",
      productId: "p2",
      userId: "buyer1",
      username: "Sarah Jenkins",
      rating: 5,
      comment: "The AMOLED screen is beautiful! Tracking matches my actual runs perfectly.",
      createdAt: new Date().toISOString()
    }
  ]
};

// State variable to know if we are in Fallback Mode
export let isFallbackMode = false;

// Function to save memory state to local JSON file
const persistJsonDB = () => {
  try {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(fallbackData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local JSON DB:', err.message);
  }
};

// Initial database connection setup
export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/shopez';
  try {
    console.log('Attempting to connect to MongoDB...');
    mongoose.set('strictQuery', false);
    // Timeout in 3 seconds to fail fast and trigger fallback
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('✨ MongoDB Connected successfully!');
    isFallbackMode = false;
  } catch (error) {
    console.warn(`⚠️ MongoDB connection failed: ${error.message}`);
    console.warn('⚡ Initializing ShopEZ Resilient Fallback Mode (Local JSON Database)...');
    isFallbackMode = true;

    // Load from existing JSON file if present
    if (fs.existsSync(JSON_DB_PATH)) {
      try {
        const fileContent = fs.readFileSync(JSON_DB_PATH, 'utf-8');
        fallbackData = JSON.parse(fileContent);
        console.log('✅ Loaded data from local data.json');
      } catch (err) {
        console.error('⚠️ Could not parse data.json, initializing empty template:', err.message);
        persistJsonDB();
      }
    } else {
      persistJsonDB();
      console.log('✅ Initialized new local data.json with sample products');
    }
  }
};

// Helper to generate unique string IDs for Mock Mode
const generateId = () => Math.random().toString(36).substring(2, 9);

// Unified DB Adapter class to abstract both MongoDB and JSON DB operations
export class DatabaseModel {
  constructor(collectionName, mongooseSchema, mongooseModel) {
    this.collectionName = collectionName;
    this.schema = mongooseSchema;
    this.model = mongooseModel;
  }

  async find(query = {}) {
    if (!isFallbackMode) {
      return await this.model.find(query).lean();
    } else {
      let results = [...fallbackData[this.collectionName]];
      // Basic query matching
      for (const [key, value] of Object.entries(query)) {
        if (value && typeof value === 'object') {
          // Handle simple $gt, $lt if necessary, or pass through
          continue;
        }
        results = results.filter(item => String(item[key]) === String(value));
      }
      return results;
    }
  }

  async findById(id) {
    if (!isFallbackMode) {
      return await this.model.findById(id).lean();
    } else {
      const match = fallbackData[this.collectionName].find(item => String(item.id) === String(id) || String(item._id) === String(id));
      return match || null;
    }
  }

  async findOne(query = {}) {
    if (!isFallbackMode) {
      return await this.model.findOne(query).lean();
    } else {
      const results = await this.find(query);
      return results[0] || null;
    }
  }

  async create(data) {
    if (!isFallbackMode) {
      const newDoc = new this.model(data);
      return await newDoc.save();
    } else {
      const newDoc = {
        id: generateId(),
        _id: generateId(),
        createdAt: new Date().toISOString(),
        ...data
      };
      fallbackData[this.collectionName].push(newDoc);
      persistJsonDB();
      return newDoc;
    }
  }

  async findByIdAndUpdate(id, updateData) {
    if (!isFallbackMode) {
      return await this.model.findByIdAndUpdate(id, updateData, { new: true }).lean();
    } else {
      const index = fallbackData[this.collectionName].findIndex(
        item => String(item.id) === String(id) || String(item._id) === String(id)
      );
      if (index === -1) return null;
      fallbackData[this.collectionName][index] = {
        ...fallbackData[this.collectionName][index],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      persistJsonDB();
      return fallbackData[this.collectionName][index];
    }
  }

  async findByIdAndDelete(id) {
    if (!isFallbackMode) {
      return await this.model.findByIdAndDelete(id).lean();
    } else {
      const index = fallbackData[this.collectionName].findIndex(
        item => String(item.id) === String(id) || String(item._id) === String(id)
      );
      if (index === -1) return null;
      const deleted = fallbackData[this.collectionName].splice(index, 1)[0];
      persistJsonDB();
      return deleted;
    }
  }
}
