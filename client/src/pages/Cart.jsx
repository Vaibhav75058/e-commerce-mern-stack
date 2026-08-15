import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartItemRow = ({ item, updateQty, removeFromCart }) => {
  const fallbackImage = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500';
  const initialImg = item.image && !item.image.startsWith('file://') ? item.image : fallbackImage;
  const [imgSrc, setImgSrc] = useState(initialImg);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1.2rem',
      background: 'white',
      padding: '1.2rem',
      borderRadius: '12px',
      marginBottom: '1rem',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
    }}>
      <img
        src={imgSrc}
        alt={item.name}
        onError={() => setImgSrc(fallbackImage)}
        style={{ width: '85px', height: '85px', objectFit: 'cover', borderRadius: '10px' }}
      />
      <div style={{ flex: 1 }}>
        <h3 style={{ margin: '0 0 4px', color: '#1a1a2e', fontSize: '1.05rem', fontWeight: '600' }}>{item.name}</h3>
        <p style={{ margin: '0 0 8px', color: '#e94560', fontWeight: '700', fontSize: '1.1rem' }}>
          ₹{item.price.toLocaleString()} <span style={{ fontSize: '0.85rem', color: '#888', fontWeight: '400' }}>each</span>
        </p>

        {/* Quantity Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => updateQty(item._id, -1)}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              border: '1px solid #ccc',
              background: '#f8f8f8',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            -
          </button>
          <span style={{ fontWeight: '600', padding: '0 8px', fontSize: '0.95rem' }}>{item.qty}</span>
          <button
            onClick={() => updateQty(item._id, 1)}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              border: '1px solid #ccc',
              background: '#f8f8f8',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            +
          </button>
        </div>
      </div>

      <div style={{ textAlign: 'right' }}>
        <p style={{ margin: '0 0 8px', fontWeight: '700', color: '#1a1a2e', fontSize: '1.15rem' }}>
          ₹{(item.price * item.qty).toLocaleString()}
        </p>
        <button
          onClick={() => removeFromCart(item._id)}
          style={{
            background: 'none',
            color: '#f44336',
            border: 'none',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: '600',
            padding: '4px 0',
          }}>
          🗑️ Remove
        </button>
      </div>
    </div>
  );
};

const Cart = () => {
  const { cartItems, updateQty, removeFromCart, clearCart, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <p style={{ fontSize: '4rem', margin: 0 }}>🛒</p>
        <h2 style={{ color: '#1a1a2e', margin: '1rem 0 0.5rem' }}>Your Cart is Empty</h2>
        <p style={{ color: '#666', marginBottom: '1.5rem' }}>Looks like you haven't added anything to your cart yet.</p>
        <Link to='/' style={{
          background: '#e94560',
          color: 'white',
          padding: '0.8rem 2rem',
          borderRadius: '30px',
          textDecoration: 'none',
          fontWeight: '600',
          fontSize: '1rem',
          display: 'inline-block',
        }}>
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#1a1a2e', margin: 0 }}>🛒 Shopping Cart ({totalItems} items)</h2>
        <button
          onClick={clearCart}
          style={{
            background: 'none',
            border: 'none',
            color: '#888',
            cursor: 'pointer',
            fontSize: '0.9rem',
            textDecoration: 'underline',
          }}>
          Clear All
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>
        <div>
          {cartItems.map((item) => (
            <CartItemRow key={item._id} item={item} updateQty={updateQty} removeFromCart={removeFromCart} />
          ))}
        </div>

        {/* ORDER SUMMARY SIDEBAR */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
          position: 'sticky',
          top: '90px',
        }}>
          <h3 style={{ margin: '0 0 1rem', color: '#1a1a2e', fontSize: '1.1rem' }}>Order Summary</h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem', color: '#666', fontSize: '0.95rem' }}>
            <span>Subtotal ({totalItems} items)</span>
            <span>₹{totalPrice.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem', color: '#666', fontSize: '0.95rem' }}>
            <span>Delivery Fee</span>
            <span style={{ color: '#2e7d32', fontWeight: '600' }}>FREE</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '1rem 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontWeight: '700', fontSize: '1.2rem', color: '#1a1a2e' }}>
            <span>Total Amount</span>
            <span style={{ color: '#e94560' }}>₹{totalPrice.toLocaleString()}</span>
          </div>

          <button onClick={handleCheckout} style={{
            width: '100%',
            background: '#e94560',
            color: 'white',
            border: 'none',
            padding: '1rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(233, 69, 96, 0.3)',
          }}>
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;