import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import apiService from '../services/apiService';

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    const GUEST_CART_KEY = 'guest_cart_v1';

    const loadGuestCart = () => {
        try {
            const raw = localStorage.getItem(GUEST_CART_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            console.error('Failed to load guest cart', e);
            return [];
        }
    };

    const saveGuestCart = (items) => {
        try {
            localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
        } catch (e) {
            console.error('Failed to save guest cart', e);
        }
    };

    const clearGuestCart = () => {
        try {
            localStorage.removeItem(GUEST_CART_KEY);
        } catch (e) {
            console.error('Failed to clear guest cart', e);
        }
    };

    const mergeGuestCart = async (userId) => {
        const guestItems = loadGuestCart();
        if (!guestItems.length) return;

        for (const it of guestItems) {
            try {
                await apiService.addToCart(userId, it.productId || it.productId, it.quantity || 1);
            } catch (e) {
                console.warn('Failed to merge guest cart item', it, e);
            }
        }

        clearGuestCart();
        await fetchCartFromBackend(userId);
    };

    // Fetch cart from backend when user logs in or load guest cart otherwise
    useEffect(() => {
        const init = async () => {
            if (user && user.userId) {
                // Merge any guest cart into the user's backend cart
                await mergeGuestCart(user.userId);
                await fetchCartFromBackend(user.userId);
            } else {
                const guest = loadGuestCart();
                setCart(guest || []);
            }
        };
        init();
    }, [user]); // Removed mergeGuestCart dependency to avoid infinite loop

    // Fetch cart items from backend
    const fetchCartFromBackend = async (userId) => {
        setLoading(true);
        setError(null);
        const result = await apiService.getCart(userId);

        if (result.success && result.data) {
            // Normalize Items (support Items or items)
            const items = result.data.Items || result.data.items || [];
            if (Array.isArray(items)) {
                const formattedCart = items.map(item => ({
                    id: item.productId || item.ProductId || (item.product && item.product.id),
                    name: item.productName || item.ProductName || item.product?.name || 'Unknown Product',
                    price: item.price ?? item.Price ?? (item.product?.price || 0),
                    imageUrl: item.imageUrl || item.ImageUrl || item.product?.imageUrl || item.product?.image || '',
                    quantity: item.quantity ?? item.Quantity ?? 1,
                    stock: item.stock ?? item.Stock ?? item.product?.stock ?? 0,
                    productId: item.productId || item.ProductId
                }));
                setCart(formattedCart);
                setLoading(false);
                return;
            }
        }

        setError(result.message || 'Failed to load cart');
        setCart([]);
        setLoading(false);
    };

    // Add product to cart - calls backend API
    const addToCart = async (product) => {
        const productId = product.productId || product.ProductId || product.id;
        const productIdNum = parseInt(productId);
        if (Number.isNaN(productIdNum)) {
            setError('Invalid product id. Cannot add to cart');
            return { success: false, message: 'Invalid product id' };
        }

        // Check if product is out of stock
        if (product.stock !== undefined && product.stock <= 0) {
            setError('This item is currently out of stock.');
            return { success: false, message: 'Out of stock' };
        }

        // If user not logged in -> guest cart flow (localStorage)
        if (!user || !user.userId) {
            setError(null);
            // optimistic update to local cart
            setCart(prev => {
                const found = prev.find(i => parseInt(i.productId) === productIdNum);
                if (found) {
                    const updated = prev.map(i => i.productId === found.productId ? { ...i, quantity: (i.quantity || 1) + 1 } : i);
                    saveGuestCart(updated);
                    return updated;
                } else {
                    const newItem = {
                        id: productIdNum,
                        productId: productIdNum,
                        name: product.Name || product.name,
                        price: product.Price ?? product.price ?? 0,
                        imageUrl: product.ImageUrl || product.imageUrl || product.image || '',
                        quantity: 1
                    };
                    const updated = [...prev, newItem];
                    saveGuestCart(updated);
                    return updated;
                }
            });

            return { success: true, message: 'Product added to guest cart' };
        }

        // Logged-in user flow: optimistic UI update then call backend
        const userIdNum = parseInt(user.userId);
        if (Number.isNaN(userIdNum)) {
            setError('Invalid user id. Please re-login.');
            return { success: false, message: 'Invalid user id' };
        }

        // Take snapshot to be able to revert on failure
        const snapshot = cart;

        // Optimistic update in UI
        setCart(prev => {
            const found = prev.find(i => parseInt(i.productId) === productIdNum);
            if (found) {
                return prev.map(i => i.productId === found.productId ? { ...i, quantity: (i.quantity || 1) + 1 } : i);
            }
            const newItem = {
                id: productIdNum,
                productId: productIdNum,
                name: product.Name || product.name,
                price: product.Price ?? product.price ?? 0,
                imageUrl: product.ImageUrl || product.imageUrl || product.image || '',
                quantity: 1
            };
            return [...prev, newItem];
        });

        setLoading(true);
        setError(null);

        const result = await apiService.addToCart(userIdNum, productIdNum, 1);

        if (result.success) {
            // Reconcile with backend for accurate data
            await fetchCartFromBackend(userIdNum);
            setLoading(false);
            return { success: true, message: 'Product added to cart' };
        } else {
            // revert to snapshot and show error
            setCart(snapshot);
            setError(result.message || 'Failed to add product to cart');
            setLoading(false);
            return { success: false, message: result.message };
        }
    };

    // Remove product from cart - calls backend API or handles guest cart
    const removeFromCart = async (productId) => {
        // Guest flow: operate on local guest cart
        if (!user || !user.userId) {
            setCart(prev => {
                const updated = prev.filter(item => (item.productId || item.id) !== productId);
                saveGuestCart(updated);
                return updated;
            });
            return { success: true };
        }

        setLoading(true);
        setError(null);

        const result = await apiService.removeFromCart(user.userId, productId);

        setLoading(false);

        if (result.success) {
            // Update local cart immediately for better UX
            setCart(prevCart => prevCart.filter(item => item.id !== productId));
            return { success: true };
        } else {
            setError(result.message || 'Failed to remove product');
            return { success: false, message: result.message };
        }
    };

    // Update quantity - calls backend API or handles guest cart
    const updateQuantity = async (productId, quantity) => {
        const pId = parseInt(productId);
        if (quantity < 1) return removeFromCart(pId);

        // Guest flow
        if (!user || !user.userId) {
            setCart(prev => {
                const updated = prev.map(item => {
                    const itemId = parseInt(item.productId || item.id);
                    return (itemId === pId) ? { ...item, quantity } : item;
                });
                saveGuestCart(updated);
                return updated;
            });
            return { success: true };
        }

        setLoading(true);
        setError(null);

        // Update cart locally first for UX (Optimistic)
        setCart(prevCart =>
            prevCart.map(item => {
                const itemId = parseInt(item.productId || item.id);
                return (itemId === pId) ? { ...item, quantity } : item;
            })
        );

        // Call backend API
        try {
            const result = await apiService.updateCartQuantity(user.userId, pId, quantity);
            if (!result.success) {
                // Revert on failure
                await fetchCartFromBackend(user.userId);
                setError(result.message || 'Failed to update quantity');
            }
        } catch (e) {
            await fetchCartFromBackend(user.userId);
            setError('Connection error');
        }

        setLoading(false);
        return { success: true };
    };

    // Place order and clear cart
    const placeOrder = async () => {
        if (!user || !user.userId) {
            setError('Please login to place order');
            return { success: false, message: 'Not logged in' };
        }

        const userIdNum = parseInt(user.userId);
        if (Number.isNaN(userIdNum)) {
            setError('Invalid user id. Please re-login.');
            return { success: false, message: 'Invalid user id' };
        }

        if (cart.length === 0) {
            setError('Cart is empty');
            return { success: false, message: 'Cart is empty' };
        }

        setLoading(true);
        setError(null);

        const result = await apiService.placeOrder(userIdNum);

        setLoading(false);

        if (result.success) {
            // Clear cart after successful order
            setCart([]);
            return { success: true, message: 'Order placed successfully', data: result.data };
        } else {
            setError(result.message || 'Failed to place order');
            return { success: false, message: result.message };
        }
    };

    // Clear cart after successful order
    const clearCart = async () => {
        if (!user || !user.userId) return { success: false };

        setLoading(true);
        const result = await apiService.clearCart(user.userId);

        if (result.success) {
            setCart([]);
        } else {
            setError(result.message || 'Failed to clear cart');
        }
        setLoading(false);

        return result;
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);

    const value = {
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        placeOrder,
        clearCart,
        totalAmount,
        loading,
        error,
        fetchCartFromBackend
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

