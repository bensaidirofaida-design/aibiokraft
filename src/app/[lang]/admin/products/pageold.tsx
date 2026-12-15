"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Package, 
  Search, 
  Tag, 
  Star,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Layers,
  Eye,      // أيقونة إظهار
  EyeOff,   // أيقونة إخفاء
  Loader2   // أيقونة تحميل
} from "lucide-react";

// دالة مساعدة لفك تشفير الصور بأمان
function parseImages(imagesString: string | null | undefined): string[] {
  if (!imagesString) return [];
  try {
    if (Array.isArray(imagesString)) return imagesString;
    const trimmed = String(imagesString).trim();
    if (trimmed.startsWith('[') || trimmed.startsWith('"')) {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [parsed];
    }
    return [trimmed];
  } catch (e) {
    return [];
  }
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // حالة لمعرفة أي منتج يتم تحديث حالته حالياً (لمنع النقر المتكرر)
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // --- حالة نافذة الحذف ---
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    productId: string | null;
    productName: string | null;
  }>({
    isOpen: false,
    productId: null,
    productName: null,
  });

  // جلب المنتجات
  async function loadProducts() {
    try {
      const res = await fetch("/api/admin/products");
      if (!res.ok) throw new Error("Erreur");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
      setFilteredProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  // البحث الفوري
  useEffect(() => {
    const results = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(results);
  }, [searchTerm, products]);

  // --- دالة إخفاء/إظهار المنتج (API Patch) ---
  async function toggleVisibility(id: string, currentStatus: boolean) {
    setTogglingId(id);
    
    // 1. تحديث الواجهة فوراً (Optimistic Update)
    const updateLocalState = (list: any[]) => 
      list.map(p => p.id === id ? { ...p, available: !currentStatus } : p);

    setProducts(prev => updateLocalState(prev));
    setFilteredProducts(prev => updateLocalState(prev));

    try {
      // 2. إرسال الطلب للسيرفر
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: !currentStatus }) // عكس الحالة الحالية
      });

      if (!res.ok) throw new Error("Erreur mise à jour");
      
    } catch (error) {
      alert("Erreur lors de la mise à jour");
      loadProducts(); // استرجاع البيانات الأصلية في حالة الخطأ
    } finally {
      setTogglingId(null);
    }
  }

  // --- فتح نافذة الحذف ---
  function openDeleteModal(product: any) {
    setDeleteModal({
      isOpen: true,
      productId: product.id,
      productName: product.name,
    });
  }

  // --- تأكيد الحذف ---
  async function confirmDelete() {
    if (!deleteModal.productId) return;

    const id = deleteModal.productId;
    setDeleteModal({ ...deleteModal, isOpen: false });

    // تحديث الواجهة
    setProducts(prev => prev.filter(p => p.id !== id));
    setFilteredProducts(prev => prev.filter(p => p.id !== id));

    try {
      await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    } catch (error) {
      alert("Erreur lors de la suppression");
      loadProducts();
    }
  }

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const rowVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring" as const, duration: 0.5 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
  };

  return (
    <div className="pt-28 px-6 md:px-10 pb-20 max-w-7xl mx-auto relative">
      
      {/* --- Delete Confirmation Modal --- */}
      <AnimatePresence>
        {deleteModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative w-full max-w-md bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10"
            >
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Supprimer ce produit ?
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
                  Êtes-vous sûr de vouloir supprimer <br/>
                  <span className="font-bold text-gray-900 dark:text-white">"{deleteModal.productName}"</span> ?<br/>
                  Cette action est irréversible.
                </p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}
                    className="flex-1 py-3 rounded-xl font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={confirmDelete}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-900/20 transition-transform active:scale-95"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-[#14532d] dark:text-white tracking-tight">
            Gestion des Produits
          </h1>
          <p className="text-[#14532d]/60 dark:text-gray-400 mt-2">
            Ajoutez, modifiez ou supprimez vos articles ({products.length} total).
          </p>
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-200 dark:border-white/10 rounded-xl bg-white dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all shadow-sm"
            />
          </div>

          <Link
            href="/admin/products/add"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-green-700 text-white font-bold rounded-xl hover:bg-green-800 transition-all shadow-lg hover:shadow-green-900/20 transform hover:-translate-y-0.5"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Ajouter</span>
          </Link>
        </div>
      </div>

      {/* --- Table Container --- */}
      <div className="bg-white dark:bg-[#121212] rounded-3xl shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-white/5 overflow-hidden">
        
        {/* Head */}
        <div className="grid grid-cols-12 bg-gray-50/50 dark:bg-white/5 border-b border-gray-100 dark:border-white/5 py-4 px-6 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <div className="col-span-5 md:col-span-3">Produit</div>
          <div className="hidden md:block col-span-2">Catégorie</div>
          <div className="col-span-3 md:col-span-2">Prix</div>
          <div className="col-span-2 md:col-span-3 hidden md:flex justify-center">Statut</div>
          <div className="col-span-4 md:col-span-2 text-right">Actions</div>
        </div>

        {/* Body */}
        <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <Package size={48} className="mb-4 opacity-20" />
              <p>Aucun produit trouvé.</p>
            </div>
          ) : (
            <motion.div initial="hidden" animate="visible" variants={containerVariants} className="divide-y divide-gray-100 dark:divide-white/5">
              <AnimatePresence>
                {filteredProducts.map((product) => {
                  const images = parseImages(product.images);
                  const mainImage = images[0] || null;

                  return (
                    <motion.div key={product.id} variants={rowVariants} layoutId={product.id} className="grid grid-cols-12 items-center py-4 px-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                      
                      {/* Product Info */}
                      <div className="col-span-5 md:col-span-3 flex items-center gap-4">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-white/10 border border-gray-200 dark:border-white/10 flex-shrink-0">
                          {mainImage ? (
                            <img src={mainImage} alt={product.name} className={`w-full h-full object-cover transition-opacity ${!product.available ? "opacity-50 grayscale" : ""}`} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400"><Package size={20} /></div>
                          )}
                        </div>
                        <div className="truncate pr-4">
                          <p className={`font-bold truncate text-sm md:text-base ${!product.available ? "text-gray-400" : "text-gray-900 dark:text-white"}`}>{product.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate hidden md:block">{product.description || "Pas de description"}</p>
                        </div>
                      </div>

                      {/* Catégorie */}
                      <div className="hidden md:block col-span-2">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${product.category ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-900/30' : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-white/5 dark:text-gray-500 dark:border-white/5'}`}>
                          <Layers size={10} />
                          {product.category?.name || "Non classé"}
                        </span>
                      </div>

                      {/* Price */}
                      <div className="col-span-3 md:col-span-2">
                        <p className={`font-bold ${!product.available ? "text-gray-400" : "text-[#14532d] dark:text-white"}`}>{product.price.toFixed(2)} DA</p>
                        {product.onSale && product.oldPrice && product.available && (
                          <p className="text-xs text-red-500 line-through">{product.oldPrice.toFixed(2)} DA</p>
                        )}
                      </div>

                      {/* Status Badges */}
                      <div className="col-span-2 md:col-span-3 hidden md:flex justify-center gap-2 flex-wrap">
                        {product.available ? (
                          <span className="px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-[10px] font-bold border border-green-200 dark:border-green-800 flex items-center gap-1">
                            <CheckCircle2 size={10} /> Dispo
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 text-[10px] font-bold border border-gray-200 dark:border-gray-700 flex items-center gap-1">
                            <XCircle size={10} /> Masqué
                          </span>
                        )}
                        {product.onSale && product.available && (
                          <span className="px-2 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-[10px] font-bold border border-orange-200 dark:border-orange-800 flex items-center gap-1">
                            <Tag size={10} /> Promo
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="col-span-4 md:col-span-2 flex justify-end gap-2">
                        {/* 🔥 زر الإخفاء/الإظهار الجديد */}
                        <button 
                          onClick={() => toggleVisibility(product.id, product.available)} 
                          className={`p-2 rounded-lg transition-colors ${
                            product.available 
                              ? "text-gray-500 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20" 
                              : "text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                          }`}
                          title={product.available ? "Masquer du site" : "Afficher sur le site"}
                          disabled={togglingId === product.id}
                        >
                          {togglingId === product.id ? <Loader2 size={18} className="animate-spin"/> : product.available ? <Eye size={18} /> : <EyeOff size={18} />}
                        </button>

                        <Link href={`/admin/products/edit/${product.id}`} className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                          <Edit size={18} />
                        </Link>
                        
                        <button 
                          onClick={() => openDeleteModal(product)} 
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}