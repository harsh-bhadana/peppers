"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";

export type Customization = {
  label: string; // e.g. "Extra Cheese"
  price: number; // additional cost in ₹
};

export type CartItem = {
  id: string; // composite: `${menuItemId}-${customizationKey}`
  menuItemId: string;
  name: string;
  price: number; // base price + add-ons
  quantity: number;
  image?: string;
  customizations: Customization[];
};

type CartState = {
  items: CartItem[];
  isCartOpen: boolean;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (
    item: Omit<CartItem, "quantity">,
    quantity?: number,
    openCart?: boolean
  ) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  cartTotal: number;
  itemCount: number;
  clearCart: () => void;
  isHydrated: boolean;
};

const STORAGE_KEY = "peppers-cart";
const SERVER_SNAPSHOT: CartState = { items: [], isCartOpen: false };

let clientSnapshot: CartState | null = null;
const listeners = new Set<() => void>();

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to read cart from storage", e);
    return [];
  }
}

function writeStoredCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error("Failed to save cart to storage", e);
  }
}

function getClientSnapshot(): CartState {
  if (clientSnapshot === null) {
    clientSnapshot = { items: readStoredCart(), isCartOpen: false };
  }
  return clientSnapshot;
}

function getServerSnapshot(): CartState {
  return SERVER_SNAPSHOT;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      clientSnapshot = {
        items: readStoredCart(),
        isCartOpen: clientSnapshot?.isCartOpen ?? false,
      };
      emit();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function setCartState(updater: (prev: CartState) => CartState, persistItems = false) {
  const prev = getClientSnapshot();
  const next = updater(prev);
  clientSnapshot = next;
  if (persistItems) {
    writeStoredCart(next.items);
  }
  emit();
}

const emptySubscribe = () => () => {};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const setIsCartOpen = (isOpen: boolean) => {
    setCartState((prev) => ({ ...prev, isCartOpen: isOpen }));
  };

  const addToCart = (
    newItem: Omit<CartItem, "quantity">,
    quantity = 1,
    openCart = true
  ) => {
    const qty = Math.max(1, quantity);
    setCartState((prev) => {
      const existingItem = prev.items.find((item) => item.id === newItem.id);
      const items = existingItem
        ? prev.items.map((item) =>
            item.id === newItem.id
              ? { ...item, quantity: item.quantity + qty }
              : item
          )
        : [...prev.items, { ...newItem, quantity: qty }];
      return { items, isCartOpen: openCart ? true : prev.isCartOpen };
    }, true);
  };

  const removeFromCart = (id: string) => {
    setCartState(
      (prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      }),
      true
    );
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }
    setCartState(
      (prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        ),
      }),
      true
    );
  };

  const clearCart = () => {
    setCartState((prev) => ({ ...prev, items: [] }), true);
  };

  const cartTotal = state.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const itemCount = state.items.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        addToCart,
        removeFromCart,
        updateQuantity,
        isCartOpen: state.isCartOpen,
        setIsCartOpen,
        cartTotal,
        itemCount,
        clearCart,
        isHydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
