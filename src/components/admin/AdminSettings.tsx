"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Save, Plus, Trash2, Settings, Layers, DollarSign, Loader2, 
  ArrowLeft, CheckCircle, XCircle, X 
} from "lucide-react";

// Define the shape of the dictionary part needed for this page
type AdminSettingsDict = {
  title: string;
  backToAdmin: string; // New key
  categoriesTitle: string;
  newCategoryPlaceholder: string;
  noCategories: string;
  deleteConfirm: string;
  pricesTitle: string;
  pricesDescription: string;
  smallLabel: string;
  mediumLabel: string;
  largeLabel: string;
  saveButton: string;
  popupSuccessTitle: string; // New key
  popupSuccessMessage: string; // New key
  popupClose: string; // New key
};

interface AdminSettingsPageProps {
  dict: AdminSettingsDict;
  lang: string; // Added lang to handle navigation correctly
}

export default function AdminSettingsPage({ dict, lang }: AdminSettingsPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  
  // Categories State
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategory, setNewCategory] = useState("");
  
  // Prices State
  const [prices, setPrices] = useState({
    defaultPriceSmall: 0,
    defaultPriceMedium: 0,
    defaultPriceLarge: 0,
  });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch Data
  useEffect(() => {
    async function loadData() {
      try {
        const [catRes, setRes] = await Promise.all([
          fetch("/api/admin/categories"),
          fetch("/api/admin/settings")
        ]);
        
        setCategories(await catRes.json());
        setPrices(await setRes.json());
      } catch (error) {
        console.error("Error loading settings");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // --- Handlers ---

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name: newCategory })
    });
    
    if (res.ok) {
      const added = await res.json();
      setCategories([added, ...categories]);
      setNewCategory("");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm(dict.deleteConfirm)) return;
    await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    setCategories(categories.filter(c => c.id !== id));
  };

  const handleSavePrices = async () => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prices)
      });
      
      if (res.ok) {
        setSaveSuccess(true);
        setShowModal(true);
      } else {
        setSaveSuccess(false); // In case you want to handle errors differently
        alert("Error saving");
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin"/></div>;

  return (
    <div className="pt-28 px-4 md:px-8 pb-20 max-w-6xl mx-auto min-h-screen bg-[#f9f8f4] dark:bg-black relative">
      
      {/* Back Button */}
      <button 
        onClick={() => router.push(`/${lang}/admin`)}
        className="mb-6 flex items-center gap-2 text-gray-500 hover:text-[#14532d] dark:text-gray-400 dark:hover:text-white transition-colors font-medium"
      >
        <ArrowLeft size={20} />
        {dict.backToAdmin}
      </button>

      <h1 className="text-3xl font-black text-[#14532d] dark:text-white mb-8 flex items-center gap-2">
        <Settings /> {dict.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* 1. Category Management */}
        <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white">
            <Layers className="text-blue-600"/> {dict.categoriesTitle}
          </h2>
          
          <form onSubmit={handleAddCategory} className="flex gap-2 mb-6">
            <input 
              type="text" 
              placeholder={dict.newCategoryPlaceholder} 
              className="flex-1 p-3 rounded-xl border bg-gray-50 dark:bg-white/5 dark:border-white/10"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
            />
            <button type="submit" className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
              <Plus />
            </button>
          </form>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {categories.map(cat => (
              <div key={cat.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                <span className="font-bold text-gray-700 dark:text-gray-300">{cat.name}</span>
                <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            {categories.length === 0 && <p className="text-gray-400 text-center">{dict.noCategories}</p>}
          </div>
        </div>

        {/* 2. Default Design Prices */}
        <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 h-fit">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white">
            <DollarSign className="text-green-600"/> {dict.pricesTitle}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {dict.pricesDescription}
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1 text-gray-500">{dict.smallLabel}</label>
              <div className="relative">
                <input 
                  type="number" 
                  className="w-full p-3 pl-10 rounded-xl border bg-gray-50 dark:bg-white/5"
                  value={prices.defaultPriceSmall}
                  onChange={e => setPrices({...prices, defaultPriceSmall: parseFloat(e.target.value)})}
                />
                <span className="absolute left-3 top-3 text-gray-400">DA</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-gray-500">{dict.mediumLabel}</label>
              <div className="relative">
                <input 
                  type="number" 
                  className="w-full p-3 pl-10 rounded-xl border bg-gray-50 dark:bg-white/5"
                  value={prices.defaultPriceMedium}
                  onChange={e => setPrices({...prices, defaultPriceMedium: parseFloat(e.target.value)})}
                />
                <span className="absolute left-3 top-3 text-gray-400">DA</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1 text-gray-500">{dict.largeLabel}</label>
              <div className="relative">
                <input 
                  type="number" 
                  className="w-full p-3 pl-10 rounded-xl border bg-gray-50 dark:bg-white/5"
                  value={prices.defaultPriceLarge}
                  onChange={e => setPrices({...prices, defaultPriceLarge: parseFloat(e.target.value)})}
                />
                <span className="absolute left-3 top-3 text-gray-400">DA</span>
              </div>
            </div>

            <button 
              onClick={handleSavePrices}
              className="w-full py-3 bg-[#14532d] text-white font-bold rounded-xl hover:bg-green-800 transition-all flex justify-center gap-2 mt-4 shadow-lg shadow-green-900/20"
            >
              <Save size={20} /> {dict.saveButton}
            </button>
          </div>
        </div>
      </div>

      {/* --- POPUP MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#222] rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl transform scale-100 transition-all relative border border-gray-100 dark:border-white/10">
            
            <button 
              onClick={() => setShowModal(false)} 
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4 text-green-600 dark:text-green-400">
                <CheckCircle size={32} strokeWidth={3} />
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {dict.popupSuccessTitle}
              </h3>
              
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {dict.popupSuccessMessage}
              </p>
              
              <button 
                onClick={() => setShowModal(false)}
                className="w-full py-3 bg-gray-900 dark:bg-white dark:text-black text-white font-bold rounded-xl hover:bg-gray-800 transition-all"
              >
                {dict.popupClose}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}