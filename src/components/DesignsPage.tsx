"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { 
  Plus, UploadCloud, Loader2, Image as ImageIcon, 
  Search, CheckCircle2, Clock, AlertTriangle 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Design {
  id: string;
  name: string;
  image: string;
  // 🔥 بدل price بهادو:
  priceSmall: number;
  priceMedium: number;
  priceLarge: number;
  approved: boolean;
  userId: string;
  user?: { name: string };
}

interface DesignsPageProps {
  dict: any;
  lang: string;
}

export default function DesignsPage({ dict, lang }: DesignsPageProps) {
  const isArabic = lang === "ar";
  const designsDict = dict?.DesignsPage || {};
  
  const { data: session } = useSession();
  const router = useRouter();
  
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // حالات الرفع (Upload)
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [designName, setDesignName] = useState("");
  const [loadingUpload, setLoadingUpload] = useState(false);

  // حالة النافذة المنبثقة (Popup)
  const [modal, setModal] = useState({ show: false, type: 'error', message: '' });

  // --- جلب التصاميم ---
  const fetchDesigns = async () => {
    try {
      const res = await fetch("/api/designs");
      if (res.ok) {
        setDesigns(await res.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  // --- دالة رفع التصميم المحسنة ---
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. التحقق من تسجيل الدخول واختيار الملف
    if (!uploadFile || !session) {
      setModal({ 
        show: true, 
        type: 'error', 
        message: designsDict.upload_required || "Veuillez sélectionner une image et vous connecter." 
      });
      return;
    }

    // 2. 🔥 التحقق من حجم الملف (Max 4MB) 🔥
    if (uploadFile.size > 4 * 1024 * 1024) {
      setModal({
        show: true, 
        type: 'error',
        message: isArabic 
          ? "حجم الصورة كبير جداً (أقصى حد 4 ميجا)" 
          : "L'image est trop volumineuse (Max 4MB)"
      });
      return;
    }

    setLoadingUpload(true);
    try {
      // 3. رفع الصورة
      const formData = new FormData();
      formData.append("file", uploadFile);
      const upRes = await fetch("/api/upload", { method: "POST", body: formData });
      
      if (!upRes.ok) {
        if (upRes.status === 413) throw new Error("File too large");
        throw new Error("Échec du téléchargement");
      }
      
      const { url } = await upRes.json();

      // 4. حفظ التصميم في القاعدة
      const saveRes = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: designName, image: url })
      });

      if (saveRes.ok) {
        // ✅ نجاح
        setModal({ 
          show: true, 
          type: 'success', 
          message: designsDict.upload_success || "Design téléchargé avec succès ! En attente d'approbation." 
        });
        
        // تنظيف الفورم
        setUploadFile(null);
        setDesignName("");
        setIsUploading(false); // إغلاق نافذة الرفع
        fetchDesigns(); // تحديث القائمة
      } else {
        throw new Error("Erreur lors de l'enregistrement");
      }
    } catch (error: any) {
      console.error(error);
      setModal({ 
        show: true, 
        type: 'error', 
        message: error.message === "File too large" 
          ? (isArabic ? "الصورة كبيرة جداً" : "Image trop grande")
          : (designsDict.upload_error || "Une erreur s'est produite.") 
      });
    } finally {
      setLoadingUpload(false);
    }
  };

  // --- الانتقال للمنتجات ---
  const handleSelectDesign = (design: Design) => {
    router.push(`/${lang}/products?designId=${design.id}`);
  };

  // تصفية البحث
  const filteredDesigns = designs.filter(d => 
    d.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto min-h-screen bg-[#f9f8f4] dark:bg-black transition-colors">
      
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-black text-[#14532d] dark:text-white mb-3">
          {designsDict.page_title || "Bibliothèque de Designs"}
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          {designsDict.page_description || "Choisissez un design unique à imprimer sur nos produits, ou téléchargez votre propre création."}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8 bg-white dark:bg-[#1a1a1a] p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-white/5">
        
        {/* البحث */}
        <div className="relative w-full md:w-96">
          <Search className={`absolute ${isArabic ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
          <input 
            type="text" 
            placeholder={designsDict.search_placeholder || "Rechercher un design..."}
            className={`w-full ${isArabic ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 rounded-xl bg-gray-50 dark:bg-black border-none focus:ring-2 focus:ring-green-500 outline-none`}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* زر الرفع */}
        {session ? (
          <button 
            onClick={() => setIsUploading(true)}
            className="flex items-center gap-2 px-6 py-3 bg-[#14532d] text-white font-bold rounded-xl hover:bg-green-800 transition-all shadow-lg active:scale-95 w-full md:w-auto justify-center"
          >
            <Plus size={20} /> {designsDict.add_design_button || "Ajouter mon design"}
          </button>
        ) : (
          <button 
            onClick={() => router.push(`/${lang}/login`)} 
            className="text-sm text-gray-500 underline hover:text-green-600"
          >
            {designsDict.login_to_upload || "Connectez-vous pour ajouter votre design"}
          </button>
        )}
      </div>

      {/* Grid Designs */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-green-700" size={40}/>
        </div>
      ) : filteredDesigns.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          {designsDict.no_designs || "Aucun design trouvé."}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {filteredDesigns.map((design) => (
            <div 
              key={design.id} 
              onClick={() => handleSelectDesign(design)}
              className="group relative bg-white dark:bg-[#1a1a1a] rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 shadow-sm hover:shadow-xl transition-all cursor-pointer"
            >
              {/* صورة التصميم */}
              <div className="aspect-square relative bg-[url('/transparent-bg.png')] bg-gray-50 dark:bg-gray-900">
                <Image 
                  src={design.image} 
                  alt={design.name} 
                  fill 
                  className="object-contain p-4 transition-transform group-hover:scale-110" 
                />
                
              {/* بادج الأسعار S / M / L */}
                <div className="absolute top-2 left-2 bg-black/80 text-white text-[9px] px-2 py-1.5 rounded-lg font-bold backdrop-blur-md border border-white/10 shadow-sm flex flex-col items-start gap-0.5 z-10">
                  <span className="text-gray-300"><span className="text-white">S :</span> {design.priceSmall} DA</span>
                  <span className="text-gray-300"><span className="text-white">M :</span> {design.priceMedium} DA</span>
                  <span className="text-gray-300"><span className="text-white">L :</span> {design.priceLarge} DA</span>
                </div>

                {/* بادج الحالة (للمستخدم نفسه) */}
                {!design.approved && (
                  <span className="absolute top-2 right-2 bg-yellow-100 text-yellow-700 text-[10px] px-2 py-1 rounded-full font-bold flex items-center gap-1 border border-yellow-200">
                    <Clock size={10} /> {designsDict.pending || "En attente"}
                  </span>
                )}
              </div>

              {/* المعلومات */}
              <div className="p-3 text-center">
                <h3 className="font-bold text-gray-900 dark:text-white truncate text-sm">
                  {design.name || designsDict.unnamed || "Sans nom"}
                </h3>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {design.userId === session?.user?.email ? 
                    designsDict.my_design || "Mon design" : 
                    (design.user?.name || designsDict.brand_name || "KRAFTWEB")}
                </p>
                <div className="mt-3 py-2 w-full bg-gray-50 dark:bg-white/5 text-[#14532d] dark:text-green-400 text-xs font-bold rounded-lg group-hover:bg-[#14532d] group-hover:text-white transition-colors">
                  {designsDict.choose_design || "Choisir ce design"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Upload */}
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#1a1a1a] rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold mb-4 text-center">
              {designsDict.upload_modal_title || "Ajouter un nouveau design"}
            </h2>
            
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">
                  {designsDict.design_name_label || "Nom du design"}
                </label>
                <input 
                  type="text" 
                  required 
                  className={`w-full p-3 rounded-xl border bg-gray-50 dark:bg-black/20 outline-none focus:ring-2 focus:ring-green-500 ${isArabic ? 'text-right' : 'text-left'}`}
                  placeholder={designsDict.design_name_placeholder || "Ex: Logo d'équipe, fleur..."}
                  value={designName}
                  onChange={e => setDesignName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-1">
                  {designsDict.image_file_label || "Fichier image (PNG)"}
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-white/20 rounded-xl p-6 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-colors relative">
                  <input 
                    type="file" 
                    accept="image/png" 
                    required 
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={e => setUploadFile(e.target.files?.[0] || null)}
                  />
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <UploadCloud size={32} />
                    <span className="text-sm">
                      {uploadFile ? uploadFile.name : designsDict.click_to_select || "Cliquez pour sélectionner une image"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsUploading(false)}
                  className="flex-1 py-3 rounded-xl font-bold border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  {designsDict.cancel_button || "Annuler"}
                </button>
                <button 
                  type="submit" 
                  disabled={loadingUpload}
                  className="flex-1 py-3 rounded-xl font-bold bg-[#14532d] text-white hover:bg-green-800 transition-colors flex items-center justify-center gap-2"
                >
                  {loadingUpload ? <Loader2 className="animate-spin"/> : designsDict.upload_button || "Télécharger"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- 🔥 POPUP MODAL (Success & Error) 🔥 --- */}
      <AnimatePresence>
        {modal.show && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            {/* الخلفية المظللة */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setModal({ ...modal, show: false })}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            {/* محتوى النافذة */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className={`relative bg-white dark:bg-[#1a1a1a] rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border ${modal.type === 'success' ? 'border-green-500/30' : 'border-red-500/30'} text-center`}
            >
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce ${modal.type === 'success' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'}`}>
                {modal.type === 'success' ? <CheckCircle2 size={40} /> : <AlertTriangle size={40} />}
              </div>

              <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
                {modal.type === 'success' ? (isArabic ? "تم بنجاح!" : "Succès !") : (isArabic ? "تنبيه" : "Attention")}
              </h3>
              
              <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium leading-relaxed">
                {modal.message}
              </p>

              <button 
                onClick={() => setModal({ ...modal, show: false })}
                className={`w-full py-3.5 rounded-xl text-white font-bold shadow-lg transition-all active:scale-95 ${modal.type === 'success' ? 'bg-[#14532d] hover:bg-green-800 shadow-green-900/20' : 'bg-red-600 hover:bg-red-700 shadow-red-900/20'}`}
              >
                {isArabic ? "حسناً" : "D'accord"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}