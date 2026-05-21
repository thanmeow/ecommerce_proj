import React from 'react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { cart, activeView, setActiveView, user, toggleRole, isLocalOnly } = useApp();

  const totalCartItems = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <nav className="glass-panel" style={{
      margin: '20px auto',
      maxWidth: '1200px',
      padding: '16px 28px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: '20px',
      zIndex: 99,
      borderRadius: '24px'
    }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => setActiveView('catalog')}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '800',
          fontSize: '20px',
          color: 'black',
          boxShadow: 'var(--neon-shadow)',
          fontFamily: 'var(--font-title)'
        }}>
          S
        </div>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-title)' }}>
            ShopEZ
          </h1>
          <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '-4px', fontWeight: '500' }}>
            Effortless Shopping
          </p>
        </div>
      </div>

      {/* Mode / Connectivity badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{
          fontSize: '11px',
          padding: '4px 10px',
          borderRadius: '20px',
          background: isLocalOnly ? 'rgba(230, 160, 0, 0.12)' : 'rgba(16, 185, 129, 0.12)',
          color: isLocalOnly ? 'var(--warning)' : 'var(--success)',
          border: `1px solid ${isLocalOnly ? 'rgba(230, 160, 0, 0.25)' : 'rgba(16, 185, 129, 0.25)'}`,
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: isLocalOnly ? 'var(--warning)' : 'var(--success)',
            display: 'inline-block',
            boxShadow: `0 0 8px ${isLocalOnly ? 'var(--warning)' : 'var(--success)'}`
          }} />
          {isLocalOnly ? 'Resilient Demo Mode' : 'Live Express Sync'}
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '16px' }}>
          <button 
            onClick={() => setActiveView(user.role === 'seller' ? 'dashboard' : 'catalog')}
            style={{
              background: 'none',
              border: 'none',
              color: (activeView === 'catalog' || activeView === 'dashboard') ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: (activeView === 'catalog' || activeView === 'dashboard') ? '600' : '400',
              cursor: 'pointer',
              fontSize: '15px',
              transition: 'var(--transition-fast)'
            }}
          >
            {user.role === 'seller' ? 'Seller Workspace' : 'Marketplace'}
          </button>
        </div>

        {/* Shopping Cart Trigger */}
        {user.role !== 'seller' && (
          <div 
            onClick={() => setActiveView('cart')}
            style={{
              position: 'relative',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '10px',
              background: activeView === 'cart' ? 'hsla(223, 47%, 20%, 0.6)' : 'transparent',
              transition: 'var(--transition-fast)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: activeView === 'cart' ? 'var(--primary)' : 'var(--text-primary)' }}>
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {totalCartItems > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                backgroundColor: 'var(--accent)',
                color: 'white',
                fontSize: '11px',
                fontWeight: '700',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--accent-glow)'
              }}>
                {totalCartItems}
              </span>
            )}
          </div>
        )}

        {/* Vertical divider */}
        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-glass)' }} />

        {/* User Profile / Role Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
              {user?.username}
            </p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
              {user?.role} Account
            </p>
          </div>
          
          <button 
            className="outline-btn"
            onClick={toggleRole}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              borderColor: 'rgba(255,255,255,0.1)',
              background: 'hsla(223, 47%, 18%, 0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 3h5v5"></path>
              <path d="M4 20L21 3"></path>
              <path d="M21 16v5h-5"></path>
              <path d="M15 15l6 6"></path>
              <path d="M4 4l5 5"></path>
            </svg>
            Switch to {user?.role === 'buyer' ? 'Seller' : 'Buyer'}
          </button>
        </div>
      </div>
    </nav>
  );
}
