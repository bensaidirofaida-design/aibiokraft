"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, Save, Trash2, Tag, Star, Package,
  Loader2, Image as ImageIcon, Plus, AlertCircle, 
  CheckCircle2, DollarSign, FileText, Type, Info, Percent, Layers
} from "lucide-react";
import Link from "next/link";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  
  // حالات التحميل
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // البيانات
  const [images, setImages] = useState<string[]>([]);
  const [categories, setCategories] = useState<any[]>([]); // قائمة الفئات

  // النموذج
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    oldPrice: "",
    categoryId: "", // حقل الفئة
    onSale: false,
    featured: false,
    available: true,
  });

  // --- تحميل البيانات عند فتح الصفحة ---
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        // 1. جلب الفئات المتاحة
        const catRes = await fetch("/api/admin/categories");
        if (catRes.ok) {
          const cats = await catRes.json();
          setCategories(cats);
        }

        // 2. جلب بيانات المنتج الحالي
        const prodRes = await fetch(`/api/admin/products/${id}`);
        if (!prodRes.ok) throw new Error("Produit introuvable");
        
        const data = await prodRes.json();

        // 3. ملء النموذج بالبيانات
        setFormData({
          name: data.name || "",
          description: data.description || "",
          price: data.price?.toString() || "",
          oldPrice: data.oldPrice?.toString() || "",
          categoryId: data.categoryId || "", // 🔥 استرجاع الفئة المحفوظة
          onSale: data.onSale || false,
          featured: data.featured || false,
          available: data.available !== false, // الافتراضي true
        });

        // 4. معالجة الصور
        let imgs: string[] = [];
        if (data.images) {
          try {
            // التعامل مع الصور سواء كانت مصفوفة أو نص JSON
            if (Array.isArray(data.images)) {
              imgs = data.images;
            } else {
              const trimmed = String(data.images).trim();
              if (trimmed.startsWith('[') || trimmed.startsWith('"')) {
                const parsed = JSON.parse(trimmed);
                imgs = Array.isArray(parsed) ? parsed : [parsed];
              } else {
                imgs = [trimmed];
              }
            }
          } catch (e) {
            imgs = [];
          }
        }
        setImages(imgs);

      } catch (err: any) {
        console.error(err);
        setError("Impossible de charger les données du produit.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadData();
    }
  }, [id]);

  // --- رفع الصور ---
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

  // --- حفظ التعديلات ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        oldPrice: formData.oldPrice ? parseFloat(formData.oldPrice) : null,
        images: JSON.stringify(images),
        // إرسال الفئة (أو null إذا كانت فارغة)
        categoryId: formData.categoryId || null 
      };

      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Erreur serveur lors de la mise à jour");
      
      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      window.scrollTo(0, 0);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9f8f4] dark:bg-black">
      <div className="text-center">
        <Loader2 className="animate-spin text-[#14532d] mx-auto mb-4" size={40} />
        <p className="text-gray-500">Chargement du produit...</p>
      </div>
    </div>
  );

  return (
    <div className="pt-28 px-4 md:px-8 pb-20 max-w-6xl mx-auto bg-[#f9f8f4] dark:bg-black min-h-screen transition-colors">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-600 mb-2 transition-colors">
            <ArrowLeft size={16} /> Retour aux produits
          </Link>
          <h1 className="text-3xl md:text-4xl font-black text-[#14532d] dark:text-white tracking-tight">
            Modifier le Produit
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Mettez à jour les informations du produit ci-dessous.
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            type="button" 
            onClick={() => router.back()}
            className="px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 bg-white dark:bg-white/10 hover:bg-gray-50 dark:hover:bg-white/20 transition-colors shadow-sm"
          >
            Annuler
          </button>
          <button 
            onClick={handleSubmit}
            disabled={saving || uploading}
            className="px-6 py-3 rounded-xl font-bold text-white bg-[#14532d] hover:bg-green-800 disabled:opacity-50 transition-all shadow-lg shadow-green-900/20 flex items-center gap-2"
          >
            {saving ? <Loader2 className="animate-spin" /> : <Save size={20} />} Sauvegarder
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-2">
          <AlertCircle size={20} />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Main Content) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* General Info */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-700 dark:text-green-400"><Package size={20} /></div>
              Informations Générales
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  <Type size={16} className="text-[#14532d]" /> Nom du produit *
                </label>
                <input 
                  type="text" 
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all font-medium"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: T-Shirt Premium"
                />
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  <FileText size={16} className="text-[#14532d]" /> Description
                </label>
                <textarea 
                  rows={6}
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none transition-all resize-none font-medium leading-relaxed"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Détails du produit..."
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-700 dark:text-blue-400"><ImageIcon size={20} /></div>
              Galerie Média
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group border-2 border-gray-100 dark:border-white/10 hover:border-[#14532d] transition-all bg-gray-50">
                  <img src={img} alt="preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                    <button type="button" onClick={() => removeImage(idx)} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {idx === 0 && <span className="absolute top-2 left-2 bg-[#14532d] text-white text-[10px] px-2 py-1 rounded-full font-bold shadow-sm border border-white/20">Principale</span>}
                </div>
              ))}
              
              <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-300 dark:border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-[#14532d] hover:bg-green-50 dark:hover:bg-green-900/10 transition-all group bg-gray-50 dark:bg-white/5">
                {uploading ? (
                  <Loader2 className="animate-spin text-[#14532d] mb-2" size={32} />
                ) : (
                  <Plus className="text-gray-400 group-hover:text-[#14532d] mb-2 transition-colors" size={32} />
                )}
                <span className="text-xs font-bold text-gray-400 group-hover:text-[#14532d]">Ajouter Image</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column (Settings) */}
        <div className="space-y-8">
          
          {/* 🔥 Catégorie (Organisation) 🔥 */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-700 dark:text-indigo-400"><Layers size={20} /></div>
              Organisation
            </h2>
            
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <div className="relative">
                <select 
                  className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 outline-none appearance-none cursor-pointer font-medium"
                  value={formData.categoryId}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                >
                  <option value="">Sélectionner une catégorie...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                  <Layers size={16} />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Détermine où le produit apparaîtra.</p>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-700 dark:text-yellow-400"><DollarSign size={20} /></div>
              Tarification
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Prix de vente (DA) *
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full pl-5 pr-12 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500/50 outline-none font-black text-lg"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">DA</span>
                </div>
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-gray-500 dark:text-gray-400 mb-2">
                  Ancien Prix (Optionnel)
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full pl-5 pr-12 py-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 focus:ring-2 focus:ring-green-500/50 outline-none"
                    value={formData.oldPrice}
                    onChange={e => setFormData({...formData, oldPrice: e.target.value})}
                    placeholder="0.00"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400">DA</span>
                  
                  {formData.price && formData.oldPrice && parseFloat(formData.oldPrice) > parseFloat(formData.price) && (
                    <div className="absolute right-14 top-1/2 -translate-y-1/2 bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <Percent size={10} />
                      -{Math.round(((parseFloat(formData.oldPrice) - parseFloat(formData.price)) / parseFloat(formData.oldPrice)) * 100)}%
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Visibility Options */}
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5 space-y-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-700 dark:text-purple-400"><Tag size={20} /></div>
              Paramètres
            </h2>

            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex flex-col">
                <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                  <CheckCircle2 size={16} className="text-green-600" /> Disponible
                </span>
                <span className="text-xs text-gray-500 mt-1">Le produit est visible pour les clients.</span>
              </div>
              <div className="relative">
                <input type="checkbox" className="sr-only peer" checked={formData.available} onChange={e => setFormData({...formData, available: e.target.checked})} />
                <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-green-600 transition-colors"></div>
                <div className="absolute top-1 left-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
              </div>
            </label>

            <hr className="border-gray-100 dark:border-white/5" />

            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex flex-col">
                <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                  <Tag size={16} className="text-orange-500" /> En Promotion
                </span>
                <span className="text-xs text-gray-500 mt-1">Ajoute un badge "Promo".</span>
              </div>
              <div className="relative">
                <input type="checkbox" className="sr-only peer" checked={formData.onSale} onChange={e => setFormData({...formData, onSale: e.target.checked})} />
                <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-orange-500 transition-colors"></div>
                <div className="absolute top-1 left-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
              </div>
            </label>

            <hr className="border-gray-100 dark:border-white/5" />

            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex flex-col">
                <span className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                  <Star size={16} className="text-yellow-500" /> Produit Vedette
                </span>
                <span className="text-xs text-gray-500 mt-1">Mis en avant sur l'accueil.</span>
              </div>
              <div className="relative">
                <input type="checkbox" className="sr-only peer" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} />
                <div className="w-12 h-7 bg-gray-200 dark:bg-white/10 rounded-full peer-checked:bg-yellow-500 transition-colors"></div>
                <div className="absolute top-1 left-1 bg-white w-5 h-5 rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
              </div>
            </label>
          </div>

        </div>
      </div>
    </div>
  );
}