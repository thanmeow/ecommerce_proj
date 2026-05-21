import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function CartAndCheckout() {
  const { cart, updateCartQty, clearCart, submitCheckout, setActiveView, triggerToast } = useApp();
  
  // Checkout Form Details
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'United States'
  });
  
  // Payment card simulation details
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Discount code details
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [isPromoApplied, setIsPromoApplied] = useState(false);

  // Success flow
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const promoDiscount = cartSubtotal * (discountPercent / 100);
  const cartTotal = Math.max(0, cartSubtotal - promoDiscount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'SHOPEZ20') {
      setDiscountPercent(20);
      setIsPromoApplied(true);
      triggerToast('Promo Code Applied: 20% Extra Discount!', 'success');
    } else if (promoCode.trim() !== '') {
      triggerToast('Invalid Promo Code', 'error');
    }
  };

  const handleInputChange = (field, val) => {
    setShippingAddress((prev) => ({ ...prev, [field]: val }));
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    
    // Validations
    if (!shippingAddress.fullName || !shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode) {
      triggerToast('Please complete your shipping address details', 'error');
      return;
    }
    
    if (cardNumber.length < 16 || cardExpiry.length < 5 || cardCvv.length < 3) {
      triggerToast('Please enter valid credit card details for checkout', 'error');
      return;
    }

    setIsCheckoutLoading(true);
    
    // Simulate transaction delay
    setTimeout(async () => {
      const order = await submitCheckout(shippingAddress);
      if (order) {
        setConfirmedOrder(order);
        triggerToast('Order confirmed successfully!', 'success');
      } else {
        triggerToast('Payment transaction failed. Try again.', 'error');
      }
      setIsCheckoutLoading(false);
    }, 2000);
  };

  if (confirmedOrder) {
    return (
      <div className="fade-in" style={{ maxWidth: '650px', margin: '40px auto 60px', padding: '0 20px' }}>
        <div className="glass-panel" style={{
          padding: '40px 30px',
          textAlign: 'center',
          borderRadius: '24px',
          border: '2px solid var(--success)',
          position: 'relative'
        }}>
          {/* Confetti element */}
          <div style={{
            fontSize: '56px',
            marginBottom: '16px',
            animation: 'pulseGlow 2s infinite'
          }}>
            🎉
          </div>
          
          <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px', color: 'var(--success)', fontFamily: 'var(--font-title)' }}>
            Order Confirmed!
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '24px' }}>
            Thank you for shopping with ShopEZ. Your transaction has processed securely.
          </p>

          <div style={{
            background: 'rgba(0,0,0,0.2)',
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid var(--border-glass)',
            textAlign: 'left',
            marginBottom: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Order ID:</span>
              <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{confirmedOrder.id || confirmedOrder._id}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Deliver To:</span>
              <span style={{ fontWeight: '600' }}>{confirmedOrder.shippingAddress.fullName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Address:</span>
              <span style={{ fontWeight: '600' }}>{confirmedOrder.shippingAddress.address}, {confirmedOrder.shippingAddress.city}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', paddingTop: '8px', borderTop: '1px dashed var(--border-glass)' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Total Paid:</span>
              <span style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '15px' }}>${confirmedOrder.total.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button 
              className="glow-btn"
              onClick={() => {
                setConfirmedOrder(null);
                setActiveView('catalog');
              }}
            >
              Back to Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: '1100px', margin: '0 auto 60px', padding: '0 20px' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '24px', fontFamily: 'var(--font-title)' }}>
        Your Shopping Cart
      </h2>

      {cart.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>Your Cart is Empty</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Looks like you haven't added any products to your basket yet.</p>
          <button className="glow-btn" onClick={() => setActiveView('catalog')}>
            Explore Marketplace
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
          gap: '32px'
        }}>
          {/* Left panel: items list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cart.map((item) => (
              <div key={item.productId} className="glass-panel" style={{
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                border: '1px solid var(--border-glass)'
              }}>
                <img 
                  src={item.image} 
                  alt={item.name} 
                  style={{
                    width: '70px',
                    height: '70px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(0,0,0,0.1)'
                  }}
                />
                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '700' }}>
                    {item.name}
                  </h4>
                  <span style={{ fontSize: '14px', color: 'var(--primary)', fontWeight: '700' }}>
                    ${item.price.toFixed(2)}
                  </span>
                </div>

                {/* Qty and Remove */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: 'rgba(0,0,0,0.2)'
                  }}>
                    <button 
                      onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                      style={{
                        padding: '6px 10px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: '700'
                      }}
                    >
                      -
                    </button>
                    <span style={{ padding: '0 8px', fontSize: '13px', fontWeight: '700' }}>
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                      style={{
                        padding: '6px 10px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: '700'
                      }}
                    >
                      +
                    </button>
                  </div>

                  <button 
                    onClick={() => updateCartQty(item.productId, 0)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--danger)',
                      cursor: 'pointer',
                      padding: '4px'
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right panel: Secure checkout and total */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
              Checkout Summary
            </h3>

            {/* Order Price Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
              </div>
              {discountPercent > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--accent)' }}>
                  <span>Promo Code (20%)</span>
                  <span>-${promoDiscount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span>Shipping</span>
                <span style={{ color: 'var(--primary)', fontWeight: '600' }}>Free</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', paddingTop: '10px', borderTop: '1px solid var(--border-glass)' }}>
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Promo code field */}
            <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                placeholder="Enter Promo Code (Try SHOPEZ20)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                disabled={isPromoApplied}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-glass)',
                  backgroundColor: 'rgba(0,0,0,0.15)',
                  color: 'var(--text-primary)',
                  fontSize: '13px'
                }}
              />
              <button 
                type="submit" 
                disabled={isPromoApplied}
                className="outline-btn"
                style={{
                  padding: '10px 16px',
                  fontSize: '13px',
                  whiteSpace: 'nowrap'
                }}
              >
                {isPromoApplied ? 'Applied' : 'Apply'}
              </button>
            </form>

            {/* Shipping details Form */}
            <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid var(--border-glass)', paddingTop: '20px' }}>
              <h4 style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '700' }}>
                Secure Shipping Address
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input 
                  type="text" 
                  placeholder="Full Name"
                  required
                  value={shippingAddress.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-glass)',
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    color: 'var(--text-primary)',
                    fontSize: '13px'
                  }}
                />
                
                <input 
                  type="text" 
                  placeholder="Street Address"
                  required
                  value={shippingAddress.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-glass)',
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    color: 'var(--text-primary)',
                    fontSize: '13px'
                  }}
                />

                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="text" 
                    placeholder="City"
                    required
                    value={shippingAddress.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    style={{
                      flex: 2,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px'
                    }}
                  />
                  <input 
                    type="text" 
                    placeholder="Zip Code"
                    required
                    value={shippingAddress.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value)}
                    style={{
                      flex: 1,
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

              {/* Secure Payment details */}
              <h4 style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '700', marginTop: '4px' }}>
                Secure Payment Details (Simulation)
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input 
                  type="text" 
                  placeholder="Card Number (16 Digits)"
                  maxLength="16"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-glass)',
                    backgroundColor: 'rgba(0,0,0,0.15)',
                    color: 'var(--text-primary)',
                    fontSize: '13px'
                  }}
                />

                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="text" 
                    placeholder="MM/YY"
                    maxLength="5"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                      textAlign: 'center'
                    }}
                  />
                  <input 
                    type="password" 
                    placeholder="CVV"
                    maxLength="3"
                    required
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-glass)',
                      backgroundColor: 'rgba(0,0,0,0.15)',
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                      textAlign: 'center'
                    }}
                  />
                </div>
              </div>

              {/* Secure order button */}
              <button 
                type="submit" 
                className="glow-btn"
                disabled={isCheckoutLoading}
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '14px',
                  fontSize: '15px',
                  marginTop: '8px'
                }}
              >
                {isCheckoutLoading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid white',
                      borderTop: '2px solid transparent',
                      borderRadius: '50%',
                      animation: 'successConfetti 1s linear infinite' // simple loading indicator spinner rotation
                    }} />
                    Securing Transaction...
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    Submit Order Securely
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
