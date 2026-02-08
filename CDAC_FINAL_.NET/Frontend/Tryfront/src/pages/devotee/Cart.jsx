import React from 'react';
import { useCart } from '../../context/CartContext';
import '../../styles/Cart.css';

const Cart = () => {
  const { cart, removeFromCart, placeOrder, loading, error } = useCart();

  const handlePlaceOrder = async () => {
    const result = await placeOrder();
    if (result.success) {
      alert('Order placed successfully!');
    } else {
      alert(result.message || 'Failed to place order');
    }
  };

  if (loading) return <div className="loading">Loading cart...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  if (!cart?.length) {
    return (
      <div className="empty-cart">
        <h2>Your Cart is Empty</h2>
        <p>Browse our products and add items to your cart</p>
      </div>
    );
  }

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="cart">
      <div className="cart-header">
        <h2>Shopping Cart</h2>
        <p>{cart.length} item(s) in cart</p>
      </div>

      <div className="cart-items">
        {cart.map(item => (
          <div key={item.productId} className="cart-item">
            <div className="item-info">
              <h4>{item.name}</h4>
              <p>Quantity: {item.quantity}</p>
              <p className="item-price">₹{item.price} each</p>
            </div>
            <div className="item-actions">
              <span className="item-total">₹{(item.price * item.quantity).toFixed(2)}</span>
              <button 
                className="btn btn-danger btn-sm"
                onClick={() => removeFromCart(item.productId)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="total-amount">
          <h3>Total: ₹{totalAmount.toFixed(2)}</h3>
        </div>
        <button 
          className="btn btn-primary btn-large"
          onClick={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export default Cart;
