import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function ProductCatalog() {
  const { products, addToCart, setSelectedProductId, setActiveView, isLocalOnly, fetchProductsFromServer } = useApp();
  
  // Local state for search & filtering triggers
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeSort, setActiveSort] = useState('featured');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Re-fetch products from server when filters change (if server mode is enabled)
  useEffect(() => {
    if (!isLocalOnly) {
      fetchProductsFromServer({
        search: searchTerm,
        category: activeCategory,
        minPrice,
        maxPrice,
        sortBy: activeSort
      });
    }
  }, [searchTerm, activeCategory, activeSort, minPrice, maxPrice, isLocalOnly]);

  const categories = ['All', 'Electronics', 'Accessories', 'Furniture', 'Fitness'];

  // Apply local-side filtering in fallback mode
  const filteredProducts = products.filter((p) => {
    if (isLocalOnly) {
      const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = activeCategory === 'All' || p.category.toLowerCase() === activeCategory.toLowerCase();
      
      const finalPrice = p.price * (1 - (p.discount || 0) / 100);
      const matchMin = minPrice === '' || finalPrice >= parseFloat(minPrice);
      const matchMax = maxPrice === '' || finalPrice <= parseFloat(maxPrice);
      
      return matchSearch && matchCat && matchMin && matchMax;
    }
    return true; // Server-side filters already run
  });

  // Sort products on client side in fallback mode
  const sortedProducts = [...filteredProducts];
  if (isLocalOnly) {
    if (activeSort === 'price-low') {
      sortedProducts.sort((a, b) => {
        const finalA = a.price * (1 - (a.discount || 0) / 100);
        const finalB = b.price * (1 - (b.discount || 0) / 100);
        return finalA - finalB;
      });
    } else if (activeSort === 'price-high') {
      sortedProducts.sort((a, b) => {
        const finalA = a.price * (1 - (a.discount || 0) / 100);
        const finalB = b.price * (1 - (b.discount || 0) / 100);
        return finalB - finalA;
      });
    } else if (activeSort === 'rating') {
      sortedProducts.sort((a, b) => b.rating - a.rating);
    } else if (activeSort === 'discount') {
      sortedProducts.sort((a, b) => (b.discount || 0) - (a.discount || 0));
    }
  }

  const renderStars = (rating) => {
    const stars = [];
    const r = Math.round(rating || 5);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= r ? 'var(--warning)' : 'var(--text-muted)', fontSize: '13px' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  const handleProductClick = (id) => {
    setSelectedProductId(id);
    setActiveView('detail');
  };

  return (
    <div className="fade-in" style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 20px' }}>
      {/* Intro Header Hero Banner */}
      <div style={{
        textAlign: 'center',
        padding: '50px 20px',
        background: 'radial-gradient(ellipse at center, hsla(162, 85%, 42%, 0.05) 0%, transparent 60%)',
        marginBottom: '20px'
      }}>
        <h2 style={{
          fontSize: '44px',
          fontFamily: 'var(--font-title)',
          fontWeight: '800',
          lineHeight: '1.2',
          marginBottom: '12px'
        }}>
          Effortless Style. <span className="gradient-text">Seamless Living.</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '600px', margin: '0 auto', fontWeight: '400' }}>
          Explore curated modern items, high-fidelity acoustics, smart wristwatches, and ergonomic aesthetics designed to simplify your life.
        </p>
      </div>

      {/* Control Panel: Search & Filters */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Row 1: Search & Pricing */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          {/* Search bar */}
          <div style={{ flex: '2', minWidth: '280px', position: 'relative' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search products, categories, features..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 20px 14px 48px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)',
                backgroundColor: 'hsla(222, 47%, 6%, 0.5)',
                color: 'var(--text-primary)',
                transition: 'var(--transition-fast)'
              }}
            />
          </div>

          {/* Pricing input fields */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '220px' }}>
            <input
              type="number"
              placeholder="Min $"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)',
                backgroundColor: 'hsla(222, 47%, 6%, 0.5)',
                color: 'var(--text-primary)'
              }}
            />
            <span style={{ color: 'var(--text-muted)' }}>—</span>
            <input
              type="number"
              placeholder="Max $"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)',
                backgroundColor: 'hsla(222, 47%, 6%, 0.5)',
                color: 'var(--text-primary)'
              }}
            />
          </div>

          {/* Sort selector dropdown */}
          <div style={{ minWidth: '180px' }}>
            <select
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 20px',
                borderRadius: '12px',
                border: '1px solid var(--border-glass)',
                backgroundColor: 'hsla(222, 47%, 6%, 0.5)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <option value="featured">Sort by: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated ⭐</option>
              <option value="discount">Biggest Discounts 🏷️</option>
            </select>
          </div>
        </div>

        {/* Row 2: Category Filter Selector */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: '1px solid',
                borderColor: activeCategory === cat ? 'var(--primary)' : 'var(--border-glass)',
                backgroundColor: activeCategory === cat ? 'var(--primary-glow)' : 'transparent',
                color: activeCategory === cat ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      {sortedProducts.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
          <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No products found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search criteria, price range, or category filter.</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
          gap: '24px'
        }}>
          {sortedProducts.map((p) => {
            const finalPrice = p.price * (1 - (p.discount || 0) / 100);
            
            return (
              <div 
                key={p.id || p._id}
                className="glass-panel" 
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  position: 'relative',
                  cursor: 'pointer',
                  border: '1px solid var(--border-glass)',
                  height: '100%'
                }}
                onClick={() => handleProductClick(p.id || p._id)}
              >
                {/* Discount Badge */}
                {p.discount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '16px',
                    left: '16px',
                    background: 'linear-gradient(135deg, var(--accent) 0%, #b800ff 100%)',
                    color: 'white',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: '700',
                    zIndex: 2,
                    boxShadow: 'var(--accent-glow)'
                  }}>
                    -{p.discount}% OFF
                  </span>
                )}

                {/* Product Image Cover */}
                <div style={{
                  position: 'relative',
                  width: '100%',
                  height: '200px',
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  overflow: 'hidden'
                }}>
                  <img
                    src={p.image}
                    alt={p.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                </div>

                {/* Product Meta Body */}
                <div style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  flex: '1',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: '700', letterSpacing: '0.05em' }}>
                      {p.category}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {renderStars(p.rating)}
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                        ({p.rating || 5.0})
                      </span>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', lineBreak: 'anywhere' }}>
                    {p.name}
                  </h3>

                  <p style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.4',
                    display: '-webkit-box',
                    WebkitLineClamp: '2',
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    height: '36px',
                    marginBottom: '8px'
                  }}>
                    {p.description}
                  </p>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    marginTop: 'auto'
                  }}>
                    {/* Price and Stock Tag */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>
                          ${finalPrice.toFixed(2)}
                        </span>
                        {p.discount > 0 && (
                          <span style={{ fontSize: '14px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                            ${p.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <span style={{
                        fontSize: '11px',
                        color: p.stock <= 5 ? 'var(--warning)' : 'var(--text-muted)',
                        fontWeight: '600',
                        marginTop: '4px'
                      }}>
                        {p.stock === 0 ? '🚫 Out of Stock' : p.stock <= 5 ? `⚠️ Only ${p.stock} left` : `✓ In Stock (${p.stock})`}
                      </span>
                    </div>

                    {/* Quick Add to Cart button */}
                    <button
                      className="glow-btn"
                      disabled={p.stock === 0}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        opacity: p.stock === 0 ? 0.4 : 1,
                        cursor: p.stock === 0 ? 'not-allowed' : 'pointer'
                      }}
                      onClick={(e) => {
                        e.stopPropagation(); // Avoid opening product details view
                        addToCart(p);
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
