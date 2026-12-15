"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, ArrowRight, Save, Trash2, Tag, Star, Package,
  Loader2, Image as ImageIcon, Plus, AlertCircle, 
  CheckCircle2, DollarSign, FileText, Type, Info, Percent, Layers, Palette
} from "lucide-react";
import Link from "next/link";

export default function AddProductPage({ lang, dict }: { lang: string, dict: any }) {
  const router = useRouter();
  const isArabic = lang === "ar";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // 🔥 حالة جديدة لتخزين الفئات القادمة من الباك اند
  const [categories, setCategories] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    oldPrice: "",
    categoryId: "", // 🔥 حقل الفئة الجديد
    onSale: false,
    featured: false,
    available: true,
    designEnabled: true,
  });

  // 🔥 جلب الفئات عند تحميل الصفحة
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/admin/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (e) {
        console.error("Erreur chargement catégories", e);
      }
    }
    fetchCategories();
  }, []);

  // --- Image Handling ---
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    setUploading(true);
    const files = Array.from(e.target.files);
    
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        setImages(prev => [...prev, data.url]);
      }
    } catch (err) { alert("Erreur lors de l'upload"); } 
    finally { setUploading(false); }
  }

  function removeImage(index: number) {
    setImages(prev => prev.filter((_, i) => i !== index));
  }

  // --- Submit ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name || !formData.price || images.length === 0) {
      setError(dict.error_required);
      window.scrollTo(0, 0);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        oldPrice: formData.oldPrice ? parseFloat(formData.oldPrice) : null,
        images: JSON.stringify(images)
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Erreur serveur");

      router.push(`/${lang}/admin/products`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Erreur inconnue");
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`pt-28 px-4 md:px-8 pb-20 max-w-6xl mx-auto ${isArabic ? 'font-cairo' : ''}`}>
      
      {/* --- Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <Link href={`/${lang}/admin/products`} className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-600 mb-2 transition-colors">
            {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />} {dict.btn_back}
          </Link>
          <h1 className="text-3xl md:text-4xl font-black text-[#14532d] dark:text-white tracking-tight">
            {dict.title}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {dict.subtitle}
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            type="button" 
            onClick={() => router.back()}
            className="px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 transition-colors"
          >
            {dict.btn_cancel}
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading || uploading}
            className="px-6 py-3 rounded-xl font-bold text-white bg-green-700 hover:bg-green-800 disabled:opacity-50 transition-all shadow-lg shadow-green-900/20 flex items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />} {dict.btn_save}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3">
          <AlertCircle size={20} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- Left Column (Main Info & Images) --- */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* General Info */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-700 dark:text-green-400"><Package size={20} /></div>
              {dict.tab_general}
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  <Type size={16} className="text-green-600" /> {dict.label_name}
                </label>
                <input 
                  type="text" 
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all font-medium placeholder-gray-400"
                  placeholder={dict.placeholder_name}
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  <FileText size={16} className="text-green-600" /> {dict.label_desc}
                </label>
                <textarea 
                  rows={6}
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all resize-none font-medium placeholder-gray-400"
                  placeholder={dict.placeholder_desc}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-700 dark:text-blue-400"><ImageIcon size={20} /></div>
              {dict.tab_media}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group border-2 border-gray-100 dark:border-white/10 hover:border-green-500 transition-all">
                  <img src={img} alt="preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button type="button" onClick={() => removeImage(idx)} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {idx === 0 && <span className={`absolute top-2 ${isArabic ? 'right-2' : 'left-2'} bg-green-600 text-white text-[10px] px-2 py-1 rounded-full font-bold shadow-sm`}>{dict.image_main}</span>}
                </div>
              ))}
              
              <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-300 dark:border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/10 transition-all group">
                {uploading ? (
                  <Loader2 className="animate-spin text-green-600 mb-2" size={32} />
                ) : (
                  <Plus className="text-gray-400 group-hover:text-green-600 mb-2 transition-colors" size={32} />
                )}
                <span className="text-xs font-bold text-gray-400 group-hover:text-green-700">{dict.image_add}</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            </div>
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2">
                <Info size={16} className="mt-0.5 shrink-0" />
                <span>
                  {dict.image_tip}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* --- Right Column (Settings) --- */}
        <div className="space-y-8">

          {/* 🔥 قسم اختيار الفئة (Category) الجديد 🔥 */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-700 dark:text-indigo-400"><Layers size={20} /></div>
              {dict.tab_org}
            </h2>
            
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                {dict.label_cat}
              </label>
              <div className="relative">
                <select 
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 outline-none appearance-none cursor-pointer font-medium"
                  value={formData.categoryId}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                >
                  <option value="">{dict.select_cat}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className={`absolute ${isArabic ? 'left-5' : 'right-5'} top-1/2 -translate-y-1/2 pointer-events-none text-gray-500`}>
                  <Layers size={16} />
                </div>
              </div>
            </div>
          </div>
          
          {/* Pricing */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-700 dark:text-yellow-400"><DollarSign size={20} /></div>
              {dict.tab_price}
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  {dict.label_price}
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    className={`w-full ${isArabic ? 'pr-5 pl-12' : 'pl-5 pr-12'} py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 outline-none font-black text-lg`}
                    placeholder="0.00"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                  />
                  <span className={`absolute ${isArabic ? 'left-5' : 'right-5'} top-1/2 -translate-y-1/2 text-gray-400 font-bold`}>DA</span>
                </div>
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-500 dark:text-gray-400 mb-2">
                  {dict.label_old_price}
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    className={`w-full ${isArabic ? 'pr-5 pl-12' : 'pl-5 pr-12'} py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 focus:ring-2 focus:ring-green-500/50 outline-none`}
                    placeholder="0.00"
                    value={formData.oldPrice}
                    onChange={e => setFormData({...formData, oldPrice: e.target.value})}
                  />
                  <span className={`absolute ${isArabic ? 'left-5' : 'right-5'} top-1/2 -translate-y-1/2 text-gray-400`}>DA</span>
                  
                  {formData.price && formData.oldPrice && parseFloat(formData.oldPrice) > parseFloat(formData.price) && (
                    <div className={`absolute ${isArabic ? 'left-14' : 'right-14'} top-1/2 -translate-y-1/2 bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1`}>
                      <Percent size={10} />
                      -{Math.round(((parseFloat(formData.oldPrice) - parseFloat(formData.price)) / parseFloat(formData.oldPrice)) * 100)}%
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Visibility & Status */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-xl shadow-gray-100/50 dark:shadow-none border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-700 dark:text-purple-400"><Tag size={20} /></div>
              {dict.tab_settings}
            </h2>
            
            <div className="space-y-6">
              {/* Toggle 1 */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex flex-col">
                  <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <CheckCircle2 size={16} className="text-green-600" /> {dict.label_available}
                  </span>
                </div>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" checked={formData.available} onChange={e => setFormData({...formData, available: e.target.checked})} />
                  <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-green-600 transition-colors"></div>
                  <div className={`absolute top-1 ${isArabic ? 'right-1 peer-checked:-translate-x-5' : 'left-1 peer-checked:translate-x-5'} bg-white w-5 h-5 rounded-full transition-transform shadow-sm`}></div>
                </div>
              </label>

              <hr className="border-gray-100 dark:border-white/5" />

              {/* Toggle 2 */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex flex-col">
                  <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <Palette size={16} className="text-indigo-500" /> {dict.label_design_enabled}
                  </span>
                </div>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" checked={formData.designEnabled} onChange={e => setFormData({...formData, designEnabled: e.target.checked})} />
                  <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-indigo-500 transition-colors"></div>
                  <div className={`absolute top-1 ${isArabic ? 'right-1 peer-checked:-translate-x-5' : 'left-1 peer-checked:translate-x-5'} bg-white w-5 h-5 rounded-full transition-transform shadow-sm`}></div>
                </div>
              </label>

              <hr className="border-gray-100 dark:border-white/5" />

              {/* Toggle 3 */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex flex-col">
                  <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <Tag size={16} className="text-orange-500" /> {dict.label_on_sale}
                  </span>
                </div>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" checked={formData.onSale} onChange={e => setFormData({...formData, onSale: e.target.checked})} />
                  <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-orange-500 transition-colors"></div>
                  <div className={`absolute top-1 ${isArabic ? 'right-1 peer-checked:-translate-x-5' : 'left-1 peer-checked:translate-x-5'} bg-white w-5 h-5 rounded-full transition-transform shadow-sm`}></div>
                </div>
              </label>

              <hr className="border-gray-100 dark:border-white/5" />

              {/* Toggle 4 */}
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex flex-col">
                  <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <Star size={16} className="text-yellow-500" /> {dict.label_featured}
                  </span>
                </div>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} />
                  <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-yellow-500 transition-colors"></div>
                  <div className={`absolute top-1 ${isArabic ? 'right-1 peer-checked:-translate-x-5' : 'left-1 peer-checked:translate-x-5'} bg-white w-5 h-5 rounded-full transition-transform shadow-sm`}></div>
                </div>
              </label>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
