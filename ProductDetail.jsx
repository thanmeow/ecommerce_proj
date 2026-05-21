import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function ProductDetail() {
  const { 
    selectedProductId, 
    products, 
    addToCart, 
    setActiveView, 
    user, 
    isLocalOnly,
    triggerToast 
  } = useApp();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const API_BASE_URL = 'http://localhost:5000/api';

  // Find product details
  useEffect(() => {
    const prod = products.find(p => p.id === selectedProductId || p._id === selectedProductId);
    if (prod) {
      setProduct(prod);
      loadReviews(prod.id || prod._id);
    }
  }, [selectedProductId, products]);

  // Load reviews from backend or fallback to local
  const loadReviews = async (prodId) => {
    if (isLocalOnly) {
      // Fetch local initial reviews if available, or generate mock
      const mockReviews = [
        {
          id: "r1",
          productId: "p1",
          userId: "buyer2",
          username: "Sarah Jenkins",
          rating: 5,
          comment: "Absolutely outstanding soundstage. ANC isolates perfectly in a busy office environment!",
          createdAt: new Date().toISOString()
        },
        {
          id: "r2",
          productId: "p1",
          userId: "buyer3",
          username: "David Chen",
          rating: 4,
          comment: "Super comfortable for hours, high-quality build, but the bass feels slightly elevated.",
          createdAt: new Date().toISOString()
        },
        {
          id: "r3",
          productId: "p2",
          userId: "buyer2",
          username: "Sarah Jenkins",
          rating: 5,
          comment: "The AMOLED screen is beautiful! Tracking matches my actual runs perfectly.",
          createdAt: new Date().toISOString()
        }
      ];
      setReviews(mockReviews.filter(r => r.productId === prodId));
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/reviews/${prodId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      triggerToast('Please write a review comment', 'error');
      return;
    }

    setReviewLoading(true);
    const prodId = product.id || product._id;

    if (isLocalOnly) {
      const reviewData = {
        id: "r" + Math.random().toString(36).substring(2, 9),
        productId: prodId,
        userId: user.id,
        username: user.username,
        rating: newRating,
        comment: newComment,
        createdAt: new Date().toISOString()
      };

      setReviews((prev) => [reviewData, ...prev]);
      
      // Update local product aggregate rating
      const updatedReviews = [reviewData, ...reviews];
      const sum = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0);
      const avg = parseFloat((sum / updatedReviews.length).toFixed(1));
      
      product.rating = avg; // Dynamic update

      triggerToast('Review submitted successfully', 'success');
      setNewComment('');
      setNewRating(5);
      setReviewLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: prodId,
          userId: user.id,
          username: user.username,
          rating: newRating,
          comment: newComment
        })
      });

      if (res.ok) {
        triggerToast('Review submitted successfully!', 'success');
        setNewComment('');
        setNewRating(5);
        // Refresh product rating inside context list
        const refreshedReviewsRes = await fetch(`${API_BASE_URL}/reviews/${prodId}`);
        if (refreshedReviewsRes.ok) {
          const freshReviews = await refreshedReviewsRes.json();
          setReviews(freshReviews);
        }
      }
    } catch (err) {
      console.error('Error posting review:', err);
      triggerToast('Could not post review', 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  if (!product) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', textAlign: 'center' }}>
        <h3>Loading product details...</h3>
      </div>
    );
  }

  const finalPrice = product.price * (1 - (product.discount || 0) / 100);

  const renderStars = (rating, onClick = null) => {
    const stars = [];
    const r = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span 
          key={i} 
          onClick={onClick ? () => onClick(i) : null}
          style={{ 
            color: i <= r ? 'var(--warning)' : 'var(--text-muted)', 
            fontSize: onClick ? '24px' : '15px',
            cursor: onClick ? 'pointer' : 'default',
            marginRight: '2px'
          }}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1000px', margin: '0 auto 60px', padding: '0 20px' }}>
      {/* Back navigation */}
      <button 
        onClick={() => setActiveView('catalog')}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '15px',
          fontWeight: '500',
          marginBottom: '28px',
          transition: 'var(--transition-fast)'
        }}
        onMouseOver={(e) => e.currentTarget.style.color = 'var(--primary)'}
        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Back to Marketplace
      </button>

      {/* Main product column grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
        gap: '40px',
        marginBottom: '50px'
      }}>
        {/* Left Column: Product Image */}
        <div className="glass-panel" style={{
          borderRadius: '24px',
          overflow: 'hidden',
          padding: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(0,0,0,0.15)',
          maxHeight: '450px'
        }}>
          <img 
            src={product.image} 
            alt={product.name} 
            style={{
              width: '100%',
              height: '100%',
              maxHeight: '400px',
              objectFit: 'cover',
              borderRadius: '16px',
              boxShadow: '0 12px 24px rgba(0,0,0,0.2)'
            }}
          />
        </div>

        {/* Right Column: Meta details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <span style={{
              fontSize: '12px',
              textTransform: 'uppercase',
              color: 'var(--primary)',
              fontWeight: '800',
              letterSpacing: '0.1em',
              backgroundColor: 'var(--primary-glow)',
              padding: '6px 12px',
              borderRadius: '20px',
              display: 'inline-block',
              marginBottom: '12px'
            }}>
              {product.category}
            </span>
            <h2 style={{ fontSize: '38px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-title)' }}>
              {product.name}
            </h2>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <div style={{ display: 'flex' }}>
                {renderStars(product.rating)}
              </div>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                ({product.rating || 5.0} Rating from {reviews.length} reviews)
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--border-glass)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)' }}>
                ${finalPrice.toFixed(2)}
              </span>
              {product.discount > 0 && (
                <>
                  <span style={{ fontSize: '18px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                    ${product.price.toFixed(2)}
                  </span>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: '700',
                    color: 'white',
                    backgroundColor: 'var(--accent)',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    boxShadow: 'var(--accent-glow)'
                  }}>
                    SAVE {product.discount}%
                  </span>
                </>
              )}
            </div>

            <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              Shipping fee: <span style={{ color: 'var(--primary)', fontWeight: '600' }}>Free Shipping</span>
            </div>
          </div>

          {/* Product Description */}
          <div>
            <h4 style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Product Details
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.6' }}>
              {product.description}
            </p>
          </div>

          {/* Action Trigger */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                fontSize: '13px',
                color: product.stock <= 5 ? 'var(--warning)' : 'var(--success)',
                fontWeight: '600'
              }}>
                {product.stock === 0 ? '🚫 Temporarily Out of Stock' : product.stock <= 5 ? `⚠️ Running Low! Only ${product.stock} items remaining` : `✓ In Stock (${product.stock} items available)`}
              </span>
            </div>
            
            <button 
              className="glow-btn"
              disabled={product.stock === 0}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '16px',
                fontSize: '16px',
                opacity: product.stock === 0 ? 0.5 : 1,
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer'
              }}
              onClick={() => addToCart(product)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              Add to Shopping Cart
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Review and rating details */}
      <hr style={{ border: 'none', height: '1px', backgroundColor: 'var(--border-glass)', marginBottom: '40px' }} />

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '40px'
      }}>
        {/* Left pane: Add Review form */}
        <div>
          <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '16px' }}>
            Customer Review
          </h3>
          
          <form onSubmit={handleReviewSubmit} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Rating Stars picker */}
            <div>
              <label style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Overall Rating
              </label>
              <div style={{ display: 'flex' }}>
                {renderStars(newRating, setNewRating)}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label htmlFor="review-comment" style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Write your Review
              </label>
              <textarea 
                id="review-comment"
                placeholder="Share your experience using this product. What did you like? What could be improved?"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows="4"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-glass)',
                  backgroundColor: 'hsla(222, 47%, 6%, 0.5)',
                  color: 'var(--text-primary)',
                  resize: 'vertical',
                  fontSize: '14px'
                }}
              />
            </div>

            <button 
              type="submit" 
              className="glow-btn"
              disabled={reviewLoading}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '14px',
                justifyContent: 'center'
              }}
            >
              {reviewLoading ? 'Publishing...' : 'Publish Review'}
            </button>
          </form>
        </div>

        {/* Right pane: Reviews timeline list */}
        <div>
          <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '16px' }}>
            Review Log ({reviews.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '420px', overflowY: 'auto', paddingRight: '8px' }}>
            {reviews.length === 0 ? (
              <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <p>No reviews posted yet. Be the first to review this product!</p>
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id || r._id} className="glass-panel" style={{ padding: '16px 20px', border: '1px solid var(--border-glass)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                        {r.username}
                      </span>
                      <span style={{
                        fontSize: '11px',
                        color: 'var(--primary)',
                        backgroundColor: 'var(--primary-glow)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        marginLeft: '8px',
                        fontWeight: '600'
                      }}>
                        Verified Buyer
                      </span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div style={{ marginBottom: '8px' }}>
                    {renderStars(r.rating)}
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {r.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
