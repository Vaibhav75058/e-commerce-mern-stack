import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const { cartItems, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const API_BASE = 'https://e-commerce-mern-stack-0okr.onrender.com';

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchSavedAddresses();
  }, [user]);

  const fetchSavedAddresses = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${API_BASE}/api/address`, config);
      setAddresses(data || []);
      if (data && data.length > 0) {
        selectSavedAddress(data[0]);
      }
    } catch (error) {
      console.log('Error fetching saved addresses:', error.message);
    }
  };

  const selectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    const fullStreet = [addr.flat, addr.area].filter(Boolean).join(', ') || addr.address || '';
    setAddress(fullStreet);
    setCity(addr.city || '');
    setPincode(addr.pincode || '');
    setPhone(addr.phone || '');
  };

  const handlePlaceOrder = async () => {
    if (!address || !city || !pincode || !phone) {
      alert('Please fill in all shipping address fields');
      return;
    }
    setLoading(true);
    try {
      const orderData = {
        orderItems: cartItems.map((item) => ({
          name: item.name,
          qty: item.qty,
          image: item.image || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500',
          price: item.price,
          product: item._id,
        })),
        shippingAddress: { address, city, pincode, phone },
        totalPrice,
      };
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post(`${API_BASE}/api/orders`, orderData, config);
      clearCart();
      navigate(`/order/${data._id}`);
    } catch (error) {
      alert(error.response?.data?.message || 'Something went wrong while placing order');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '850px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a2e', marginBottom: '1.5rem' }}>📦 Checkout & Shipping</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 2px 15px rgba(0,0,0,0.08)',
        }}>
          {/* SAVED ADDRESSES SELECTOR */}
          {addresses.length > 0 && (
            <div style={{ marginBottom: '1.5rem', background: '#f8f9fa', padding: '1rem', borderRadius: '8px', border: '1px solid #e9ecef' }}>
              <h4 style={{ margin: '0 0 0.8rem', color: '#1a1a2e', fontSize: '0.95rem' }}>🏡 Select Saved Address</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    onClick={() => selectSavedAddress(addr)}
                    style={{
                      padding: '0.8rem',
                      borderRadius: '6px',
                      border: selectedAddressId === addr._id ? '2px solid #e94560' : '1px solid #ddd',
                      background: selectedAddressId === addr._id ? '#fff0f3' : 'white',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}>
                    <p style={{ margin: 0, fontWeight: '600', color: '#1a1a2e' }}>{addr.fullName || user.name} ({addr.type || 'Home'})</p>
                    <p style={{ margin: '2px 0 0', color: '#666' }}>
                      {[addr.flat, addr.area, addr.city, addr.pincode].filter(Boolean).join(', ')}
                    </p>
                    <p style={{ margin: '2px 0 0', color: '#888' }}>📞 {addr.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3 style={{ margin: '0 0 1rem', color: '#1a1a2e', fontSize: '1.1rem' }}>Delivery Address</h3>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.3rem', fontWeight: '500', fontSize: '0.9rem' }}>Street Address / Flat No.</label>
            <input
              type='text'
              placeholder='House No, Building Name, Street'
              value={address}
              onChange={(e) => { setAddress(e.target.value); setSelectedAddressId(''); }}
              style={{
                width: '100%',
                padding: '0.7rem',
                borderRadius: '6px',
                border: '1px solid #ccc',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.3rem', fontWeight: '500', fontSize: '0.9rem' }}>City</label>
              <input
                type='text'
                placeholder='City'
                value={city}
                onChange={(e) => { setCity(e.target.value); setSelectedAddressId(''); }}
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '6px',
                  border: '1px solid #ccc',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.3rem', fontWeight: '500', fontSize: '0.9rem' }}>Pincode</label>
              <input
                type='text'
                placeholder='Pincode'
                value={pincode}
                onChange={(e) => { setPincode(e.target.value); setSelectedAddressId(''); }}
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '6px',
                  border: '1px solid #ccc',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.3rem', fontWeight: '500', fontSize: '0.9rem' }}>Phone Number</label>
            <input
              type='text'
              placeholder='10-digit mobile number'
              value={phone}
              onChange={(e) => { setPhone(e.target.value); setSelectedAddressId(''); }}
              style={{
                width: '100%',
                padding: '0.7rem',
                borderRadius: '6px',
                border: '1px solid #ccc',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 15px rgba(0,0,0,0.08)',
          position: 'sticky',
          top: '90px',
        }}>
          <h3 style={{ margin: '0 0 1rem', color: '#1a1a2e', fontSize: '1.1rem' }}>Order Items ({cartItems.length})</h3>

          <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '1rem' }}>
            {cartItems.map((item) => (
              <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ color: '#444' }}>{item.name} × {item.qty}</span>
                <span style={{ fontWeight: '600' }}>₹{(item.price * item.qty).toLocaleString()}</span>
              </div>
            ))}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '0.8rem 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', color: '#666', fontSize: '0.9rem' }}>
            <span>Items Subtotal</span>
            <span>₹{totalPrice.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
            <span>Shipping</span>
            <span style={{ color: '#2e7d32', fontWeight: '600' }}>FREE</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontWeight: '700', fontSize: '1.2rem', color: '#1a1a2e' }}>
            <span>Total Payable</span>
            <span style={{ color: '#e94560' }}>₹{totalPrice.toLocaleString()}</span>
          </div>

          <button onClick={handlePlaceOrder} disabled={loading} style={{
            width: '100%',
            padding: '1rem',
            background: '#e94560',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            cursor: 'pointer',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(233, 69, 96, 0.3)',
          }}>
            {loading ? 'Placing Order...' : 'Confirm & Place Order →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;