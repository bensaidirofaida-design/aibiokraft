// src\context\CartContext.tsx
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// تعريف شكل التصميم داخل السلة
export interface CartDesign {
  id?: string;
  image: string;
  name?: string;
  price: number;
}

export interface CartItem {
  uniqueId: string;
  id: string; 
  name: string;
  price: number;
  image: string;
  quantity: number;
  design?: CartDesign;
  printSize?: "Small" | "Medium" | "Large"; 
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: any, quantity?: number, design?: CartDesign, printSize?: "Small" | "Medium" | "Large") => void;
  removeFromCart: (uniqueId: string) => void;
  updateQuantity: (uniqueId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  // 🔥 (جديد) متغير للتأكد من أننا انتهينا من تحميل البيانات الأولية
  const [isInitialized, setIsInitialized] = useState(false);

  // 1. تحميل السلة عند البدء
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("kraftweb_cart");
      if (savedCart) {
        try {
          setItems(JSON.parse(savedCart));
        } catch (e) {
          console.error("Error parsing cart:", e);
        }
      }
      // بعد محاولة القراءة، نضع علامة أن التحميل انتهى
      setIsInitialized(true);
    }
  }, []);

  // 2. حفظ السلة عند التغيير (فقط بعد انتهاء التحميل الأولي)
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("kraftweb_cart", JSON.stringify(items));
    }
  }, [items, isInitialized]);

  // --- دالة الإضافة المعدلة ---
  const addToCart = (product: any, quantity = 1, design?: CartDesign, printSize?: "Small" | "Medium" | "Large") => {
    setItems((prev) => {
      // البحث عن منتج مطابق (نفس المنتج + نفس التصميم + نفس الحجم)
      const existingIndex = prev.findIndex((item) => {
        const sameProduct = item.id === product.id;
        const sameDesign = (!item.design && !design) || (item.design?.image === design?.image);
        // مقارنة الحجم أيضاً
        const sameSize = item.printSize === printSize;
        return sameProduct && sameDesign && sameSize;
      });

      if (existingIndex > -1) {
        const newItems = [...prev];
        newItems[existingIndex].quantity += quantity;
        return newItems;
      }

      let productImg = "/placeholder.png";
      try {
         if (product.images?.startsWith('[')) {
            const parsed = JSON.parse(product.images);
            if(Array.isArray(parsed) && parsed.length > 0) productImg = parsed[0];
         } else if (product.images) {
            productImg = product.images;
         }
      } catch(e) {}

      return [...prev, { 
        uniqueId: `${product.id}-${Date.now()}`,
        id: product.id, 
        name: product.name, 
        price: product.price, 
        image: productImg, 
        quantity,
        design,
        printSize // حفظ الحجم في السلة
      }];
    });
  };

  const removeFromCart = (uniqueId: string) => {
    setItems((prev) => prev.filter((item) => item.uniqueId !== uniqueId));
  };

  const updateQuantity = (uniqueId: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.uniqueId === uniqueId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setItems([]);

  const cartCount = items.length;
  
  const cartTotal = items.reduce((acc, item) => {
    const itemPrice = item.price + (item.design?.price || 0);
    return acc + itemPrice * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};