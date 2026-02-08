import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { Minus, Plus, Save, X } from 'lucide-react';
import '../../styles/Orders.css';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItemId, setEditingItemId] = useState(null);
  const [editQuantities, setEditQuantities] = useState({});
  const [updatingItemId, setUpdatingItemId] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!user?.userId) return;
    
    setLoading(true);
    const result = await apiService.getUserOrders(user.userId);
    if (result.success && result.data) {
      setOrders(result.data);
    } else {
      setOrders([]);
    }
    setLoading(false);
  }, [user?.userId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return '#ffc107';
      case 'completed': return '#28a745';
      case 'cancelled': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const handleStartEdit = (orderId, itemId, currentQty) => {
    setEditingItemId(`${orderId}-${itemId}`);
    setEditQuantities({ ...editQuantities, [`${orderId}-${itemId}`]: currentQty });
  };

  const handleQuantityChange = (orderId, itemId, value) => {
    const qty = Math.max(1, Math.min(999, parseInt(value) || 1));
    setEditQuantities({ ...editQuantities, [`${orderId}-${itemId}`]: qty });
  };

  const handleUpdateQuantity = async (orderId, itemId) => {
    const key = `${orderId}-${itemId}`;
    const newQty = editQuantities[key];
    
    setUpdatingItemId(key);
    const result = await apiService.updateOrderItemQuantity(orderId, itemId, newQty);
    setUpdatingItemId(null);

    if (result.success) {
      loadOrders();
      setEditingItemId(null);
    } else {
      alert(result.message || 'Failed to update quantity');
    }
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditQuantities({});
  };

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <div className="orders">
      <div className="orders-header">
        <h2>My Orders</h2>
        <button className="btn btn-secondary" onClick={loadOrders}>
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No Orders Found</h3>
          <p>You haven't placed any orders yet</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h4>Order #{order.id}</h4>
                  <p>Placed on {new Date(order.date).toLocaleDateString()}</p>
                </div>
                <div className="order-status">
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="order-items">
                {order.items?.map((item, idx) => {
                  const isEditing = editingItemId === `${order.id}-${item.id}`;
                  const currentQty = editQuantities[`${order.id}-${item.id}`] || item.quantity;
                  
                  return (
                    <div key={idx} className="order-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', borderBottom: '1px solid #eee' }}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: '500', display: 'block', marginBottom: '4px' }}>{item.name}</span>
                        <span style={{ fontSize: '0.9em', color: '#666' }}>₹{item.price}</span>
                      </div>
                      
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button 
                            onClick={() => handleQuantityChange(order.id, item.id, currentQty - 1)}
                            style={{ padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}
                          >
                            <Minus size={16} />
                          </button>
                          <input 
                            type="number" 
                            value={currentQty}
                            onChange={(e) => handleQuantityChange(order.id, item.id, e.target.value)}
                            style={{ width: '50px', padding: '6px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }}
                            min="1"
                            max="999"
                          />
                          <button 
                            onClick={() => handleQuantityChange(order.id, item.id, currentQty + 1)}
                            style={{ padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}
                          >
                            <Plus size={16} />
                          </button>
                          <button 
                            onClick={() => handleUpdateQuantity(order.id, item.id)}
                            disabled={updatingItemId === `${order.id}-${item.id}`}
                            style={{ padding: '6px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Save size={14} /> Update
                          </button>
                          <button 
                            onClick={handleCancelEdit}
                            style={{ padding: '6px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{ minWidth: '60px', textAlign: 'center' }}>Qty: <strong>{item.quantity}</strong></span>
                          <button 
                            onClick={() => handleStartEdit(order.id, item.id, item.quantity)}
                            style={{ padding: '6px 12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85em' }}
                          >
                            Edit
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <strong>Total: ₹{order.total}</strong>
                </div>
                <div className="order-actions">
                  <button className="btn btn-sm">View Details</button>
                  {order.status?.toLowerCase() === 'completed' && (
                    <button className="btn btn-sm">Download Invoice</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;