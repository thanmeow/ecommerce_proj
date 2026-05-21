import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function SellerDashboard() {
  const { 
    products, 
    user, 
    sellerAnalytics, 
    sellerOrders, 
    loadSellerDashboardData, 
    createProduct, 
    deleteProduct, 
    updateOrderStatus,
    loading 
  } = useApp();

  // Active sub-view in Dashboard: 'analytics', 'inventory', 'orders'
  const [dashboardTab, setDashboardTab] = useState('analytics');

  // Form State for creating a new product
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Electronics',
    price: '',
    discount: '0',
    stock: '10',
    description: '',
    image: ''
  });

  // Load dashboard details on mount or user role change
  useEffect(() => {
    if (user?.id) {
      loadSellerDashboardData(user.id);
    }
  }, [user, products]);

  const handleCreateProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.description) {
      alert('Please fill out all required fields');
      return;
    }

    const success = await createProduct({
      ...newProduct,
      sellerId: user.id
    });

    if (success) {
      // Clear form
      setNewProduct({
        name: '',
        category: 'Electronics',
        price: '',
        discount: '0',
        stock: '10',
        description: '',
        image: ''
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'var(--warning)';
      case 'Processing': return 'var(--secondary)';
      case 'Shipped': return 'var(--accent)';
      case 'Delivered': return 'var(--success)';
      default: return 'var(--text-muted)';
    }
  };

  // Extract metrics or define fallback values safely
  const metrics = sellerAnalytics?.metrics || {
    totalRevenue: 0,
    orderCount: 0,
    averageOrderValue: 0,
    activeProducts: 0
  };

  const chartData = sellerAnalytics?.chartData || [];
  const categoriesData = sellerAnalytics?.categoriesData || [];

  // Custom SVG Chart Coordinates Math
  // Assume a width of 500 and height of 200 for our responsive SVG viewport
  const maxRevenue = chartData.length > 0 ? Math.max(...chartData.map(c => c.revenue), 100) : 100;
  const svgPoints = chartData.map((c, i) => {
    const x = i * (450 / Math.max(chartData.length - 1, 1)) + 25;
    const y = 175 - (c.revenue / maxRevenue) * 130;
    return `${x},${y}`;
  }).join(' ');

  // Create area path that closes at bottom
  const areaPoints = chartData.length > 0 
    ? `25,175 ${svgPoints} ${25 + (chartData.length - 1) * (450 / Math.max(chartData.length - 1, 1))},175`
    : '';

  return (
    <div className="fade-in" style={{ maxWidth: '1200px', margin: '0 auto 60px', padding: '0 20px' }}>
      
      {/* Dashboard Toolbar Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '28px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h2 style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'var(--font-title)' }}>
            Seller Workspace
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Store Hub for {user?.username}
          </p>
        </div>

        {/* Workspace navigation sub-tabs */}
        <div className="glass-panel" style={{
          padding: '6px',
          borderRadius: '12px',
          display: 'flex',
          gap: '4px'
        }}>
          <button
            onClick={() => setDashboardTab('analytics')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: dashboardTab === 'analytics' ? 'var(--primary)' : 'transparent',
              color: dashboardTab === 'analytics' ? 'black' : 'var(--text-secondary)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition-fast)',
              fontSize: '13px'
            }}
          >
            Insights & Analytics
          </button>
          <button
            onClick={() => setDashboardTab('inventory')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: dashboardTab === 'inventory' ? 'var(--primary)' : 'transparent',
              color: dashboardTab === 'inventory' ? 'black' : 'var(--text-secondary)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition-fast)',
              fontSize: '13px'
            }}
          >
            Manage Catalog
          </button>
          <button
            onClick={() => setDashboardTab('orders')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: dashboardTab === 'orders' ? 'var(--primary)' : 'transparent',
              color: dashboardTab === 'orders' ? 'black' : 'var(--text-secondary)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition-fast)',
              fontSize: '13px'
            }}
          >
            Orders queue {sellerOrders.length > 0 && `(${sellerOrders.length})`}
          </button>
        </div>
      </div>

      {/* Workspace TAB 1: Insights & Analytics */}
      {dashboardTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Dashboard metric grids */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            {/* Metric 1 */}
            <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--primary)' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>
                Store Revenue
              </span>
              <h3 style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: 'var(--text-primary)' }}>
                ${metrics.totalRevenue.toFixed(2)}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--success)', marginTop: '4px', fontWeight: '600' }}>
                ↑ 14.5% vs last month
              </p>
            </div>

            {/* Metric 2 */}
            <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--secondary)' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>
                Orders Processed
              </span>
              <h3 style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: 'var(--text-primary)' }}>
                {metrics.orderCount}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--success)', marginTop: '4px', fontWeight: '600' }}>
                ↑ 8.2% vs last month
              </p>
            </div>

            {/* Metric 3 */}
            <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid var(--accent)' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>
                Average Order Value
              </span>
              <h3 style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: 'var(--text-primary)' }}>
                ${metrics.averageOrderValue.toFixed(2)}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Stable basket size
              </p>
            </div>

            {/* Metric 4 */}
            <div className="glass-panel" style={{ padding: '24px', borderLeft: '4px solid hsl(350, 85%, 58%)' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '700' }}>
                Active Products
              </span>
              <h3 style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px', color: 'var(--text-primary)' }}>
                {metrics.activeProducts}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--primary)', marginTop: '4px', fontWeight: '600' }}>
                Healthy inventory depth
              </p>
            </div>
          </div>

          {/* Graphical Section Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '30px'
          }}>
            {/* Custom SVG Revenue Chart */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '20px', fontFamily: 'var(--font-title)' }}>
                Monthly Store Performance
              </h3>
              
              <div style={{ width: '100%', overflowX: 'auto' }}>
                {chartData.length > 0 ? (
                  <svg viewBox="0 0 500 200" width="100%" height="100%" style={{ overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    
                    {/* Grid lines */}
                    <line x1="25" y1="175" x2="475" y2="175" stroke="var(--border-glass)" strokeWidth="1" />
                    <line x1="25" y1="110" x2="475" y2="110" stroke="var(--border-glass)" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="25" y1="45" x2="475" y2="45" stroke="var(--border-glass)" strokeWidth="0.5" strokeDasharray="4 4" />

                    {/* Gradient Area path */}
                    {areaPoints && <polygon points={areaPoints} fill="url(#chartGlow)" />}
                    
                    {/* Stroke Path Line */}
                    {svgPoints && (
                      <polyline
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth="3.5"
                        points={svgPoints}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ filter: 'drop-shadow(0px 4px 6px rgba(16, 185, 129, 0.3))' }}
                      />
                    )}

                    {/* Chart Points dots */}
                    {chartData.map((c, i) => {
                      const x = i * (450 / Math.max(chartData.length - 1, 1)) + 25;
                      const y = 175 - (c.revenue / maxRevenue) * 130;
                      return (
                        <g key={i}>
                          <circle cx={x} cy={y} r="5" fill="var(--secondary)" stroke="var(--bg-dark)" strokeWidth="2" />
                          <text x={x} y={y - 12} fill="var(--text-primary)" fontSize="10" textAnchor="middle" fontWeight="700">
                            ${Math.round(c.revenue)}
                          </text>
                          <text x={x} y="192" fill="var(--text-muted)" fontSize="10" textAnchor="middle">
                            {c.month}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>Compiling performance chart...</p>
                )}
              </div>
            </div>

            {/* Categories breakdown and recent sales */}
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-title)' }}>
                Sales by Category
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {categoriesData.map((cat, i) => {
                  const maxVal = Math.max(...categoriesData.map(c => c.value), 100);
                  const widthPercent = (cat.value / maxVal) * 100;
                  
                  return (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                        <span style={{ fontWeight: '600' }}>{cat.name}</span>
                        <span style={{ color: 'var(--primary)', fontWeight: '700' }}>${cat.value.toFixed(2)}</span>
                      </div>
                      <div style={{
                        width: '100%',
                        height: '8px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(0,0,0,0.3)',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${widthPercent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)',
                          borderRadius: '4px',
                          boxShadow: 'var(--neon-shadow)'
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Workspace TAB 2: Manage Catalog */}
      {dashboardTab === 'inventory' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '40px'
        }}>
          {/* Left panel: Inventory Creator */}
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '16px' }}>
              Publish Product
            </h3>
            
            <form onSubmit={handleCreateProductSubmit} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aether Watch 2.0"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-glass)',
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    color: 'var(--text-primary)',
                    fontSize: '13px'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                    Category *
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px'
                    }}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Fitness">Fitness</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                    Original Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="99.99"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="90"
                    placeholder="10"
                    value={newProduct.discount}
                    onChange={(e) => setNewProduct({ ...newProduct, discount: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                    Inventory Stock
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="25"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                  Image URL
                </label>
                <input
                  type="text"
                  placeholder="https://unsplash.com/..."
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-glass)',
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    color: 'var(--text-primary)',
                    fontSize: '13px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                  Product Description *
                </label>
                <textarea
                  required
                  placeholder="Describe your product's key features and specs..."
                  rows="3"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-glass)',
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="glow-btn"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '14px',
                  justifyContent: 'center',
                  marginTop: '8px'
                }}
              >
                {loading ? 'Creating...' : 'Publish Product to Marketplace'}
              </button>
            </form>
          </div>

          {/* Right panel: Active catalog item list */}
          <div>
            <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '16px' }}>
              Your Product Listings
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '500px', overflowY: 'auto', paddingRight: '8px' }}>
              {products.filter(p => p.sellerId === user.id).length === 0 ? (
                <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p>You haven't listed any products yet. Use the publisher form to create your first listing!</p>
                </div>
              ) : (
                products.filter(p => p.sellerId === user.id).map((p) => {
                  const finalP = p.price * (1 - (p.discount || 0) / 100);
                  
                  return (
                    <div key={p.id || p._id} className="glass-panel" style={{
                      padding: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      border: '1px solid var(--border-glass)'
                    }}>
                      <img 
                        src={p.image} 
                        alt={p.name} 
                        style={{
                          width: '60px',
                          height: '60px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(0,0,0,0.1)'
                        }}
                      />
                      
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)' }}>
                          {p.name}
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: '700' }}>
                            ${finalP.toFixed(2)}
                          </span>
                          {p.discount > 0 && (
                            <span style={{ fontSize: '11px', textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                              ${p.price.toFixed(2)}
                            </span>
                          )}
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            • Stock: {p.stock}
                          </span>
                        </div>
                      </div>

                      {/* Delete listing */}
                      <button
                        onClick={() => deleteProduct(p.id || p._id)}
                        disabled={loading}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--danger)',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '8px',
                          transition: 'var(--transition-fast)'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Workspace TAB 3: Orders Queue */}
      {dashboardTab === 'orders' && (
        <div>
          <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '20px' }}>
            Fulfillment Queue
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {sellerOrders.length === 0 ? (
              <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '12px' }}>
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="9" y1="9" x2="15" y2="9"></line>
                  <line x1="9" y1="13" x2="15" y2="13"></line>
                  <line x1="9" y1="17" x2="15" y2="17"></line>
                </svg>
                <h4>No customer orders yet</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Incoming purchases from buyers will appear here in real-time.</p>
              </div>
            ) : (
              sellerOrders.map((order) => (
                <div key={order.id || order._id} className="glass-panel" style={{
                  padding: '24px',
                  border: '1px solid var(--border-glass)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}>
                  {/* Order header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--border-glass)',
                    paddingBottom: '12px',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Order ID:</span>
                      <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--primary)', marginLeft: '6px' }}>{order.id || order._id}</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '12px' }}>
                        • {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        fontSize: '11px',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        backgroundColor: getStatusColor(order.status) + '22',
                        color: getStatusColor(order.status),
                        border: `1px solid ${getStatusColor(order.status)}44`,
                        fontWeight: '700',
                        textTransform: 'uppercase'
                      }}>
                        {order.status}
                      </span>
                      
                      {/* State modifications selection toggler */}
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id || order._id, e.target.value)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-glass)',
                          backgroundColor: 'rgba(0,0,0,0.2)',
                          color: 'var(--text-primary)',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="Pending">Mark: Pending</option>
                        <option value="Processing">Mark: Processing</option>
                        <option value="Shipped">Mark: Shipped</option>
                        <option value="Delivered">Mark: Delivered</option>
                        <option value="Cancelled">Mark: Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Order items lists and shipping info columns */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '24px'
                  }}>
                    {/* Left: items lists */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <h4 style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                        Purchased Items
                      </h4>
                      {order.items.map((item, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            style={{
                              width: '40px',
                              height: '40px',
                              objectFit: 'cover',
                              borderRadius: '6px'
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '13px', fontWeight: '600' }}>{item.name}</p>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              Qty: {item.quantity} • Unit: ${item.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                      
                      <div style={{ fontSize: '14px', fontWeight: '700', marginTop: '4px', paddingTop: '8px', borderTop: '1px dashed var(--border-glass)' }}>
                        Revenue Contribution: <span style={{ color: 'var(--primary)' }}>${order.total.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Right: Shipping Address details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <h4 style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                        Shipping Address
                      </h4>
                      <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                        {order.shippingAddress?.fullName}
                      </p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {order.shippingAddress?.address}
                      </p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}
                      </p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {order.shippingAddress?.country}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
