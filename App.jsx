import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import ProductCatalog from './components/ProductCatalog';
import ProductDetail from './components/ProductDetail';
import CartAndCheckout from './components/CartAndCheckout';
import SellerDashboard from './components/SellerDashboard';

function AppContent() {
  const { activeView, notifications } = useApp();

  const renderActiveView = () => {
    switch (activeView) {
      case 'catalog':
        return <ProductCatalog />;
      case 'detail':
        return <ProductDetail />;
      case 'cart':
        return <CartAndCheckout />;
      case 'dashboard':
        return <SellerDashboard />;
      default:
        return <ProductCatalog />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Premium Top Navigation Bar */}
      <Navbar />

      {/* Main Container Viewport */}
      <main style={{ flex: 1, padding: '10px 0 40px' }}>
        {renderActiveView()}
      </main>

      {/* Footer Branding */}
      <footer style={{
        textAlign: 'center',
        padding: '30px 20px',
        borderTop: '1px solid var(--border-glass)',
        color: 'var(--text-muted)',
        fontSize: '13px',
        fontWeight: '500',
        backgroundColor: 'rgba(0,0,0,0.2)',
        marginTop: 'auto'
      }}>
        <p>© 2026 ShopEZ Inc. All rights reserved. Designed for effortless e-commerce.</p>
      </footer>

      {/* Dynamic Toast Notifications Overlay Portal */}
      <div className="notifications-container">
        {notifications.map((toast) => (
          <div
            key={toast.id}
            className={`toast toast-${toast.type}`}
            style={{ display: 'flex', alignItems: 'center' }}
          >
            {toast.type === 'success' && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--success)' }}>
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            )}
            {toast.type === 'warning' && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--warning)' }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            )}
            {toast.type === 'error' && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--danger)' }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
