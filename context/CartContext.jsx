
"use client";

import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';

const CartContext = createContext();
const CART_STORAGE_KEY = 'shophoria-cart'; // Changed from session to permanent

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartHydrated, setIsCartHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      const storedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (storedCart) {
        const parsed = JSON.parse(storedCart);
        if (Array.isArray(parsed)) {
          setCartItems(parsed);
        }
      }
    } catch (error) {
      console.error("Error reading cart from localStorage:", error);
    } finally {
      setIsCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isCartHydrated) return;
    // This effect runs only on the client-side after hydration, so localStorage is never overwritten with [].
    try {
      const safeStringify = (obj) => {
        let cache = [];
        const retVal = JSON.stringify(obj, (key, value) =>
          typeof value === "object" && value !== null
            ? cache.includes(value) ? undefined : cache.push(value) && value
            : value
        );
        cache = null;
        return retVal;
      };
      localStorage.setItem(CART_STORAGE_KEY, safeStringify(cartItems));
    } catch (error) {
      console.error("Error saving cart to localStorage:", error);
    }
  }, [cartItems, isCartHydrated]);


  const toggleCart = () => {
    setIsCartOpen(prevState => !prevState);
  };

  const getCartItemId = (product) => {
    if (product.cartItemId) return product.cartItemId;
    const parts = [
      product.id,
      product.selectedVariant?.id || product.selectedVariant?.name || '',
      product.selectedColor || '',
      product.selectedSize || '',
      product.selectedWeight || ''
    ];
    if (product.selectedImageTitle) {
      parts.push(product.selectedImageTitle);
    }
    if (product.selectedImagePrice != null) {
      parts.push(`p-${product.selectedImagePrice}`);
    }
    return parts.join('_');
  };

  const addItemToCart = (product, quantityToAdd = 1) => {
    const qty = typeof quantityToAdd === 'number' && quantityToAdd > 0 ? quantityToAdd : 1;
    const cartItemId = getCartItemId(product);
    const itemToAdd = {
      ...product,
      cartItemId,
    };

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => (item.cartItemId || item.id) === cartItemId);
      if (existingItem) {
        return prevItems.map(item =>
          (item.cartItemId || item.id) === cartItemId
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prevItems, { ...itemToAdd, quantity: qty }];
    });

    if (typeof window !== 'undefined') {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'add_to_cart',
        ecommerce: {
          currency: 'BDT',
          value: (itemToAdd.price || 0) * qty,
          items: [{
            item_id: itemToAdd.id,
            item_name: resolveItemName ? resolveItemName(itemToAdd) : itemToAdd.name,
            price: itemToAdd.price,
            quantity: qty
          }]
        }
      });
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'AddToCart', {
          content_name: itemToAdd.name,
          content_ids: [itemToAdd.id],
          content_type: 'product',
          value: (itemToAdd.price || 0) * qty,
          currency: 'BDT'
        });
      }
    }

    setIsCartOpen(true);
  };

  const removeItemFromCart = (cartItemIdOrId) => {
    setCartItems(prevItems => prevItems.filter(item => (item.cartItemId || item.id) !== cartItemIdOrId && item.id !== cartItemIdOrId));
  };
  
  const updateItemQuantity = (cartItemIdOrId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItemFromCart(cartItemIdOrId);
    } else {
      setCartItems(prevItems =>
        prevItems.map(item =>
          ((item.cartItemId || item.id) === cartItemIdOrId || item.id === cartItemIdOrId)
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const total = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cartItems]);


  const value = {
    cartItems,
    isCartHydrated,
    isCartOpen,
    toggleCart,
    addItemToCart,
    removeItemFromCart,
    updateItemQuantity,
    total,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
