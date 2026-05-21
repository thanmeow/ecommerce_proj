import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const API_BASE_URL = 'http://localhost:5000/api';

// Initial Mock Products for Local-Only Client fallback
const INITIAL_MOCK_PRODUCTS = [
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
];

export const AppProvider = ({ children }) => {
  const [products, setProducts] = useState(INITIAL_MOCK_PRODUCTS);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [activeView, setActiveView] = useState('catalog'); // 'catalog', 'detail', 'cart', 'dashboard'
  const [cart, setCart] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // Auth State
  const [user, setUser] = useState({
    id: 'buyer1',
    username: 'Jane Doe',
    email: 'jane@shopez.com',
    role: 'buyer' // 'buyer' or 'seller'
  });
  const [token, setToken] = useState('mock-token-jane');
  
  // Network detection state
  const [isLocalOnly, setIsLocalOnly] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // Seller State
  const [sellerAnalytics, setSellerAnalytics] = useState(null);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [buyerOrders, setBuyerOrders] = useState([]);

  // Check backend server availability on mount
  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/products`);
        if (res.ok) {
          console.log('⚡ Connected to ShopEZ Express backend!');
          setIsLocalOnly(false);
          fetchProductsFromServer();
        }
      } catch (err) {
        console.warn('⚠️ Express server is offline. Running ShopEZ in high-fidelity client simulation mode.');
        setIsLocalOnly(true);
      }
    };
    checkServer();
  }, []);

  // Fetch products from server (called when server is online)
  const fetchProductsFromServer = async (filters = {}) => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/products`;
      const queryParams = [];
      if (filters.search) queryParams.push(`search=${filters.search}`);
      if (filters.category) queryParams.push(`category=${filters.category}`);
      if (filters.minPrice) queryParams.push(`minPrice=${filters.minPrice}`);
      if (filters.maxPrice) queryParams.push(`maxPrice=${filters.maxPrice}`);
      if (filters.sortBy) queryParams.push(`sortBy=${filters.sortBy}`);
      if (filters.sellerId) queryParams.push(`sellerId=${filters.sellerId}`);

      if (queryParams.length) {
        url += `?${queryParams.join('&')}`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Error loading products from server:', err);
    } finally {
      setLoading(false);
    }
  };

  // Toast System
  const triggerToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setNotifications((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  // Toggle user role (for instant showcase in single page application)
  const toggleRole = () => {
    const newRole = user?.role === 'buyer' ? 'seller' : 'buyer';
    const newU = {
      id: newRole === 'buyer' ? 'buyer1' : 'seller1',
      username: newRole === 'buyer' ? 'Jane Doe' : 'Premium Electronics Inc.',
      email: newRole === 'buyer' ? 'jane@shopez.com' : 'partner@shopez.com',
      role: newRole
    };
    setUser(newU);
    setToken(newRole === 'buyer' ? 'mock-token-jane' : 'mock-token-seller');
    
    if (newRole === 'seller') {
      setActiveView('dashboard');
      triggerToast('Switched to Seller Workspace', 'warning');
      loadSellerDashboardData(newU.id);
    } else {
      setActiveView('catalog');
      triggerToast('Switched to ShopEZ Catalog', 'success');
      loadBuyerOrders(newU.id);
    }
  };

  // Fetch Seller Analytics & Orders
  const loadSellerDashboardData = async (sellerId) => {
    if (isLocalOnly) {
      // Simulate dashboard loading
      const mockMetrics = {
        totalRevenue: products
          .filter(p => p.sellerId === sellerId)
          .reduce((acc, p) => acc + (p.price * 15), 1450.80),
        orderCount: 12,
        averageOrderValue: 120.90,
        activeProducts: products.filter(p => p.sellerId === sellerId).length
      };
      
      const mockChartData = [
        { month: 'Jan', revenue: 950, sales: 8 },
        { month: 'Feb', revenue: 1400, sales: 11 },
        { month: 'Mar', revenue: 1200, sales: 9 },
        { month: 'Apr', revenue: 1950, sales: 14 },
        { month: 'May', revenue: 2400, sales: 18 }
      ];

      const mockCategories = [
        { name: 'Electronics', value: 850 },
        { name: 'Accessories', value: 400 },
        { name: 'Furniture', value: 200 }
      ];

      setSellerAnalytics({
        metrics: mockMetrics,
        chartData: mockChartData,
        categoriesData: mockCategories
      });
      
      // Seed initial seller orders if empty
      if (sellerOrders.length === 0) {
        setSellerOrders([
          {
            id: "o1",
            userId: "buyer2",
            items: [
              { productId: "p1", name: "Nebula Sound X1", price: 161.49, quantity: 1, image: INITIAL_MOCK_PRODUCTS[0].image }
            ],
            total: 161.49,
            status: "Pending",
            createdAt: new Date().toISOString(),
            shippingAddress: { fullName: "Robert Smith", address: "456 Oak Avenue", city: "Seattle", postalCode: "98101", country: "USA" }
          },
          {
            id: "o2",
            userId: "buyer3",
            items: [
              { productId: "p2", name: "Aether Chronograph", price: 224.55, quantity: 1, image: INITIAL_MOCK_PRODUCTS[1].image }
            ],
            total: 224.55,
            status: "Shipped",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            shippingAddress: { fullName: "Alice Cooper", address: "789 Pine Way", city: "Denver", postalCode: "80202", country: "USA" }
          }
        ]);
      }
      return;
    }

    try {
      // Load actual details from Server
      const metricsRes = await fetch(`${API_BASE_URL}/analytics/${sellerId}`);
      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setSellerAnalytics(metricsData);
      }

      const ordersRes = await fetch(`${API_BASE_URL}/orders?sellerId=${sellerId}`);
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setSellerOrders(ordersData);
      }
    } catch (err) {
      console.error('Error fetching seller dashboard content:', err);
    }
  };

  // Load Buyer Orders
  const loadBuyerOrders = async (userId) => {
    if (isLocalOnly) {
      // Local state is preserved
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/orders?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setBuyerOrders(data);
      }
    } catch (err) {
      console.error('Error fetching buyer orders:', err);
    }
  };

  // Cart operations
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id || item.productId === product._id);
      const discountedPrice = parseFloat((product.price * (1 - (product.discount || 0) / 100)).toFixed(2));
      
      if (existing) {
        triggerToast(`Added another ${product.name} to Cart`, 'success');
        return prev.map((item) =>
          (item.productId === product.id || item.productId === product._id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      triggerToast(`${product.name} added to Cart`, 'success');
      return [
        ...prev,
        {
          productId: product.id || product._id,
          name: product.name,
          price: discountedPrice,
          quantity: 1,
          image: product.image
        }
      ];
    });
  };

  const updateCartQty = (productId, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      triggerToast('Item removed from cart', 'warning');
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Create Product (Seller flow)
  const createProduct = async (productData) => {
    setLoading(true);
    if (isLocalOnly) {
      const newP = {
        id: "p" + Math.random().toString(36).substring(2, 9),
        _id: "p" + Math.random().toString(36).substring(2, 9),
        rating: 5.0,
        ...productData,
        price: parseFloat(productData.price),
        discount: parseInt(productData.discount || 0),
        stock: parseInt(productData.stock || 10)
      };
      setProducts((prev) => [newP, ...prev]);
      triggerToast('Product added successfully', 'success');
      loadSellerDashboardData(user.id);
      setLoading(false);
      return true;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...productData, sellerId: user.id })
      });
      if (res.ok) {
        triggerToast('Product published to catalog!', 'success');
        fetchProductsFromServer();
        loadSellerDashboardData(user.id);
        setLoading(false);
        return true;
      }
    } catch (err) {
      console.error('Error posting product:', err);
      triggerToast('Could not save product', 'error');
    }
    setLoading(false);
    return false;
  };

  // Update Product (Seller flow)
  const updateProduct = async (productId, productData) => {
    setLoading(true);
    if (isLocalOnly) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId || p._id === productId) ? { ...p, ...productData } : p)
      );
      triggerToast('Product details updated', 'success');
      loadSellerDashboardData(user.id);
      setLoading(false);
      return true;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...productData, sellerId: user.id })
      });
      if (res.ok) {
        triggerToast('Product details updated!', 'success');
        fetchProductsFromServer();
        loadSellerDashboardData(user.id);
        setLoading(false);
        return true;
      }
    } catch (err) {
      console.error('Error updating product:', err);
      triggerToast('Failed to update product', 'error');
    }
    setLoading(false);
    return false;
  };

  // Delete Product (Seller flow)
  const deleteProduct = async (productId) => {
    setLoading(true);
    if (isLocalOnly) {
      setProducts((prev) => prev.filter((p) => p.id !== productId && p._id !== productId));
      triggerToast('Product removed from catalog', 'warning');
      loadSellerDashboardData(user.id);
      setLoading(false);
      return true;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerId: user.id })
      });
      if (res.ok) {
        triggerToast('Product deleted from inventory', 'warning');
        fetchProductsFromServer();
        loadSellerDashboardData(user.id);
        setLoading(false);
        return true;
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      triggerToast('Failed to delete product', 'error');
    }
    setLoading(false);
    return false;
  };

  // Submit Checkout Order
  const submitCheckout = async (checkoutDetails) => {
    setLoading(true);
    const orderTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (isLocalOnly) {
      const newOrder = {
        id: "o" + Math.random().toString(36).substring(2, 9),
        userId: user.id,
        items: [...cart],
        total: orderTotal,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        shippingAddress: checkoutDetails
      };
      
      // Update local product stocks
      setProducts((prev) =>
        prev.map((prod) => {
          const cartItem = cart.find((c) => c.productId === prod.id || c.productId === prod._id);
          if (cartItem) {
            return { ...prod, stock: Math.max(0, (prod.stock || 0) - cartItem.quantity) };
          }
          return prod;
        })
      );

      setBuyerOrders((prev) => [newOrder, ...prev]);
      // Also update sellerOrders in case they are the same user testing
      setSellerOrders((prev) => [newOrder, ...prev]);
      
      clearCart();
      triggerToast('Order confirmed! Check your email.', 'success');
      setLoading(false);
      return newOrder;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          items: cart,
          total: orderTotal,
          shippingAddress: checkoutDetails
        })
      });
      
      if (res.ok) {
        const orderCreated = await res.json();
        clearCart();
        triggerToast('Order confirmed successfully!', 'success');
        fetchProductsFromServer();
        loadBuyerOrders(user.id);
        setLoading(false);
        return orderCreated;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      triggerToast('Payment transaction failed', 'error');
    }
    setLoading(false);
    return null;
  };

  // Update Order Status (Seller dashboard control)
  const updateOrderStatus = async (orderId, newStatus) => {
    if (isLocalOnly) {
      setSellerOrders((prev) =>
        prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o)
      );
      triggerToast(`Order status updated to ${newStatus}`, 'success');
      return true;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        triggerToast(`Order marked as ${newStatus}!`, 'success');
        loadSellerDashboardData(user.id);
        return true;
      }
    } catch (err) {
      console.error('Error changing order status:', err);
      triggerToast('Could not modify order status', 'error');
    }
    return false;
  };

  return (
    <AppContext.Provider
      value={{
        products,
        setProducts,
        selectedProductId,
        setSelectedProductId,
        activeView,
        setActiveView,
        cart,
        addToCart,
        updateCartQty,
        clearCart,
        notifications,
        triggerToast,
        user,
        token,
        toggleRole,
        isLocalOnly,
        loading,
        createProduct,
        updateProduct,
        deleteProduct,
        submitCheckout,
        sellerAnalytics,
        sellerOrders,
        buyerOrders,
        loadSellerDashboardData,
        updateOrderStatus,
        fetchProductsFromServer
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
