// src\components\CartPage.tsx
"use client";

import { useCart } from "@/context/CartContext";
import { Trash2, Minus, Plus, ArrowRight, Palette, Layers } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface CartPageProps {
  dict: any;
  lang: string;
}

export default function CartPage({ dict, lang }: CartPageProps) {
  const isArabic = lang === "ar";
  const cartDict = dict?.CartPage || {};
  
  const { items, removeFromCart, updateQuantity, cartTotal } = useCart();

  // قاموس لترجمة الأحجام للعرض
  const sizeLabels: Record<string, string> = {
    Small: isArabic ? "صغير" : "Petit",
    Medium: isArabic ? "متوسط" : "Moyen",
    Large: isArabic ? "كبير" : "Grand",
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 bg-[#f9f8f4] dark:bg-black">
        <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          {cartDict.empty_cart || "Votre panier est vide"}
        </h1>
        <Link
          href={`/${lang}/products`}
          className="px-6 py-3 bg-[#14532d] text-white rounded-xl font-bold hover:bg-green-800 transition-colors"
        >
          {cartDict.discover_products || "Découvrir nos produits"}
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-4 md:px-8 max-w-6xl mx-auto min-h-screen bg-[#f9f8f4] dark:bg-black transition-colors">
      <h1 className="text-3xl font-black text-[#14532d] dark:text-white mb-8">
        {cartDict.my_cart || "Mon Panier"}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* قائمة المنتجات */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.uniqueId}
              className="flex items-center gap-4 bg-white dark:bg-[#1a1a1a] p-4 rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm relative overflow-hidden"
            >
              {/* صورة المنتج */}
              <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                />

                {item.design && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/5 mix-blend-multiply pointer-events-none">
                    <div className="relative w-12 h-12 opacity-90">
                      <Image
                        src={item.design.image}
                        alt="design"
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 dark:text-white truncate">
                  {item.name}
                </h3>
                <p className="text-[#14532d] dark:text-green-400 font-bold">
                  {item.price + (item.design?.price || 0)} DA
                </p>

                {/* تفاصيل التصميم والحجم */}
                {item.design && (
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    {/* اسم التصميم */}
                    <div className="flex items-center gap-1 text-xs text-purple-600 font-bold bg-purple-50 dark:bg-purple-900/20 px-2 py-1 rounded-lg">
                      <Palette size={12} />
                      <span>{item.design.name || cartDict.custom_design || "Design Personnalisé"}</span>
                    </div>

                    {/* 🔥 عرض حجم الطباعة بجانب التصميم */}
                    {item.printSize && (
                      <>
                        <span className="text-gray-400 text-xs">|</span>
                        <div className="flex items-center gap-1 text-xs text-blue-600 font-bold bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg">
                          <Layers size={12} />
                          <span>
                            {sizeLabels[item.printSize] || item.printSize}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col md:flex-row items-center gap-3 bg-gray-50 dark:bg-white/5 rounded-xl p-1 md:px-2">
                <button
                  onClick={() =>
                    updateQuantity(item.uniqueId, item.quantity - 1)
                  }
                  className="p-1 hover:bg-white dark:hover:bg-white/10 rounded shadow-sm"
                >
                  <Minus size={14} />
                </button>
                <span className="text-sm font-bold w-6 text-center">
                  {item.quantity}
                </span>
                <button
                  onClick={() =>
                    updateQuantity(item.uniqueId, item.quantity + 1)
                  }
                  className="p-1 hover:bg-white dark:hover:bg-white/10 rounded shadow-sm"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                onClick={() => removeFromCart(item.uniqueId)}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors ml-2"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* ملخص الطلب */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 sticky top-28">
            <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">
              {cartDict.summary || "Résumé"}
            </h2>

            <div className="space-y-3 mb-6 border-b border-gray-100 dark:border-white/10 pb-6">
              <div className="flex justify-between text-sm text-gray-500">
                <span>{cartDict.subtotal || "Sous-total"}</span>
                <span>{cartTotal} DA</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>{cartDict.delivery || "Livraison"}</span>
                <span className="text-xs italic">
                  {cartDict.calculated_next || "Calculé à l'étape suivante"}
                </span>
              </div>
            </div>

            <div className="flex justify-between mb-8">
              <span className="text-lg font-black text-gray-900 dark:text-white">
                {cartDict.total || "Total"}
              </span>
              <span className="text-xl font-black text-[#14532d] dark:text-green-400">
                {cartTotal} DA
              </span>
            </div>

            <Link
              href={`/${lang}/checkout`}
              className="w-full py-4 bg-[#14532d] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-green-900 transition-all shadow-lg shadow-green-900/20"
            >
              {cartDict.checkout || "Commander"} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}