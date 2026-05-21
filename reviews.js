import express from 'express';
import { Review, Product } from '../models/schemas.js';

const router = express.Router();

// Get reviews for a product
router.get('/:productId', async (req, res) => {
  try {
    let reviews = await Review.find({ productId: req.params.productId });
    
    // Sort reviews: newest first
    reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ message: 'Error fetching product reviews' });
  }
});

// Post a review
router.post('/', async (req, res) => {
  try {
    const { productId, userId, username, rating, comment } = req.body;

    if (!productId || !userId || !username || rating === undefined || !comment) {
      return res.status(400).json({ message: 'Missing required review fields' });
    }

    // Check if product exists
    const prod = await Product.findById(productId);
    if (!prod) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Create review
    const newReview = await Review.create({
      productId,
      userId,
      username,
      rating: parseFloat(rating),
      comment
    });

    // Re-calculate product's aggregate rating
    const allProductReviews = await Review.find({ productId });
    if (allProductReviews.length > 0) {
      const sumRatings = allProductReviews.reduce((acc, curr) => acc + curr.rating, 0);
      const avgRating = parseFloat((sumRatings / allProductReviews.length).toFixed(1));
      
      // Update product rating
      await Product.findByIdAndUpdate(productId, { rating: avgRating });
    }

    res.status(201).json(newReview);
  } catch (error) {
    console.error('Error posting review:', error);
    res.status(500).json({ message: 'Error posting review' });
  }
});

export default router;
