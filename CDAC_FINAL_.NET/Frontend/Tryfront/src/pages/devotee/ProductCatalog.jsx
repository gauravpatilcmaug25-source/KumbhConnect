import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/apiService';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '../../utils/imageUrl';
import '../../styles/ProductCatalog.css';

const ProductCatalog = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    const result = await apiService.getAllProducts();
    if (result.success && result.data) {
      setProducts(result.data);
    } else {
      setError(result.message || 'Failed to load products from database');
      setProducts([]);
    }
    setLoading(false);
  };

  const handleAddToCart = async (product) => {
    // Allow guests to add to a local guest cart (merged later on login)
    const result = await addToCart(product);
    if (result.success) {
      setMessage({ type: 'success', text: result.message || 'Product added to cart' });
      setTimeout(() => setMessage(null), 2500);
    } else {
      setMessage({ type: 'error', text: result.message || 'Failed to add to cart' });
      setTimeout(() => setMessage(null), 4000);
    }
    return result;
  };

  if (loading) return <div className="loading">Loading products from database...</div>;
  
  if (error) {
    return (
      <div className="product-catalog">
        <div className="error" style={{textAlign: 'center', padding: '40px'}}>
          <h3>Unable to Load Products</h3>
          <p>{error}</p>
          <button className="btn btn-secondary" onClick={loadProducts}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-catalog">
      <div className="catalog-header">
        <h2>Product Catalog</h2>
        <button className="btn btn-secondary" onClick={loadProducts}>
          Refresh
        </button>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <h3>No Products in Database</h3>
          <p>No products found. Please add products from admin panel.</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.map(product => (
            <div key={product.ProductId || product.id} className="product-card">
              { (product.ImageUrl || product.imageUrl || product.image) && (
                <img src={getImageUrl(product.ImageUrl || product.imageUrl || product.image)} alt={product.Name || product.name} className="product-image" />
              )}
              <div className="product-info">
                <h3>{product.Name}</h3>
                <p className="product-description">{product.Description}</p>
                <div className="product-footer">
                  <div className="product-details">
                    <span className="product-price">₹{product.Price}</span>
                    <span className="product-stock">Stock: {product.Stock}</span>
                  </div>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.Stock === 0}
                  >
                    {product.Stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Message */}
      {message && (
        <div className={`toast ${message.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {message.text}
        </div>
      )}
    </div>
  );
};

export default ProductCatalog;
