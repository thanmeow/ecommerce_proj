import express from 'express';
import { Product } from '../models/schemas.js';

const router = express.Router();

// Get all products with filters
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sortBy, sellerId } = req.query;
    
    let products = await Product.find();

    // Filter by sellerId if requested
    if (sellerId) {
      products = products.filter(p => String(p.sellerId) === String(sellerId));
    }

    // Filter by category
    if (category && category !== 'All') {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by search query (name or description)
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q)
      );
    }

    // Filter by price range (using final discounted price if applicable, or original price)
    if (minPrice) {
      products = products.filter(p => {
        const finalPrice = p.price * (1 - (p.discount || 0) / 100);
        return finalPrice >= parseFloat(minPrice);
      });
    }
    if (maxPrice) {
      products = products.filter(p => {
        const finalPrice = p.price * (1 - (p.discount || 0) / 100);
        return finalPrice <= parseFloat(maxPrice);
      });
    }

    // Sort
    if (sortBy) {
      if (sortBy === 'price-low') {
        products.sort((a, b) => {
          const priceA = a.price * (1 - (a.discount || 0) / 100);
          const priceB = b.price * (1 - (b.discount || 0) / 100);
          return priceA - priceB;
        });
      } else if (sortBy === 'price-high') {
        products.sort((a, b) => {
          const priceA = a.price * (1 - (a.discount || 0) / 100);
          const priceB = b.price * (1 - (b.discount || 0) / 100);
          return priceB - priceA;
        });
      } else if (sortBy === 'rating') {
        products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else if (sortBy === 'discount') {
        products.sort((a, b) => (b.discount || 0) - (a.discount || 0));
      }
    }

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching product catalog' });
  }
});

// Get product details by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product detail:', error);
    res.status(500).json({ message: 'Error loading product details' });
  }
});

// Create product (Seller only)
router.post('/', async (req, res) => {
  try {
    const { name, description, price, discount, image, category, sellerId, stock } = req.body;

    if (!name || !description || !price || !category || !sellerId) {
      return res.status(400).json({ message: 'Missing required product parameters' });
    }

    const defaultImage = image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';

    const newProduct = await Product.create({
      name,
      description,
      price: parseFloat(price),
      discount: discount ? parseInt(discount) : 0,
      rating: 5.0, // Initial default rating
      image: defaultImage,
      category,
      sellerId,
      stock: stock ? parseInt(stock) : 10
    });

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ message: 'Error creating product' });
  }
});

// Update product (Seller only)
router.put('/:id', async (req, res) => {
  try {
    const { name, description, price, discount, image, category, sellerId, stock } = req.body;
    
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Verify ownership
    if (String(product.sellerId) !== String(sellerId)) {
      return res.status(403).json({ message: 'Unauthorized. You do not own this product.' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, {
      name: name || product.name,
      description: description || product.description,
      price: price ? parseFloat(price) : product.price,
      discount: discount !== undefined ? parseInt(discount) : product.discount,
      image: image || product.image,
      category: category || product.category,
      stock: stock !== undefined ? parseInt(stock) : product.stock
    });

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Error updating product' });
  }
});

// Delete product (Seller only)
router.delete('/:id', async (req, res) => {
  try {
    const { sellerId } = req.body; // In a full system, this would come from verified JWT context
    
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (sellerId && String(product.sellerId) !== String(sellerId)) {
      return res.status(403).json({ message: 'Unauthorized. You do not own this product.' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product successfully deleted', id: req.params.id });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Error deleting product' });
  }
});

export default router;
