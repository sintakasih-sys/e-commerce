import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_SUMMARY = {
  totalOriginalPrice: 0,
  subtotal: 0,
  totalRetailSavings: 0,
  shippingCost: 0,
  freeShippingThreshold: 500000,
  isFreeShipping: false,
  totalAmount: 0,
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      return;
    }
    try {
      setCartLoading(true);
      const { data } = await api.get('/cart');
      setItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
    } catch {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItemToCart = async (productId, size, quantity = 1) => {
    const { data } = await api.post('/cart', { productId, size, quantity });
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
    return data;
  };

  const updateItemQty = async (itemId, quantity) => {
    const { data } = await api.patch(`/cart/${itemId}`, { quantity });
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
    return data;
  };

  const removeItem = async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    setItems(data.items || []);
    setSummary(data.summary || EMPTY_SUMMARY);
    return data;
  };

  const totalCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        totalCount,
        cartLoading,
        fetchCart,
        addItemToCart,
        updateItemQty,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart harus digunakan di dalam CartProvider');
  return ctx;
};
