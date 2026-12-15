"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  UploadCloud, CheckCircle2, XCircle, Trash2, 
  Filter, Edit3, X, FolderOpen, Users, ArrowLeft,
  Search, Image as ImageIcon, Loader2, AlertTriangle // <--- Ajout de AlertTriangle
} from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence, Variants } from "framer-motion";

interface Design {
  id: string;
  name: string | null;
  image: string;
  priceSmall: number;
  priceMedium: number;
  priceLarge: number;
  approved: boolean;
  createdAt: string;
  userId: string;
  user: {
    name: string | null;
    email: string | null;
    role: "ADMIN" | "USER";
  };
}

interface AdminDesignsClientProps {
  lang: string;
  dict: any;
}

export default function AdminDesignsClient({ lang, dict }: AdminDesignsClientProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [activeTab, setActiveTab] = useState<"ALL" | "ADMIN" | "USER">("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  // Add State
  const [isAdding, setIsAdding] = useState(false);
  const [designName, setDesignName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [addPriceSmall, setAddPriceSmall] = useState("0");
  const [addPriceMedium, setAddPriceMedium] = useState("0");
  const [addPriceLarge, setAddPriceLarge] = useState("0");

  // Edit State
  const [editingDesign, setEditingDesign] = useState<Design | null>(null);
  const [editName, setEditName] = useState("");
  const [editPriceSmall, setEditPriceSmall] = useState("0");
  const [editPriceMedium, setEditPriceMedium] = useState("0");
  const [editPriceLarge, setEditPriceLarge] = useState("0");

  // --- 🔥 NOUVEAU : State pour la suppression ---
  const [designToDelete, setDesignToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorModal, setErrorModal] = useState({ show: false, message: "" });
  // Lang Direction
  const isArabic = lang === "ar";

  async function fetchDesigns() {
    try {
      const res = await fetch("/api/admin/submissions");
      const data = await res.json();
      setDesigns(Array.isArray(data) ? data : []);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  }

  useEffect(() => { fetchDesigns(); }, []);

  // --- Handlers ---

  const handleAddDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // التحقق من وجود الملف
    if (!selectedFile) {
       setErrorModal({ 
         show: true, 
         message: dict.error_image || (isArabic ? "يرجى اختيار صورة" : "Veuillez sélectionner une image") 
       });
       return;
    }

    // 🔥🔥🔥 التحقق من الحجم (4MB) 🔥🔥🔥
    if (selectedFile.size > 4 * 1024 * 1024) {
      setErrorModal({
        show: true,
        message: isArabic 
          ? "حجم الصورة كبير جداً (أقصى حد 4 ميجا)" 
          : "L'image est trop volumineuse (Max 4MB)"
      });
      return; 
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const upRes = await fetch("/api/upload", { method: "POST", body: formData });
      if (!upRes.ok) throw new Error();
      const { url } = await upRes.json();

      const res = await fetch("/api/designs", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: designName, 
          image: url,
          priceSmall: addPriceSmall,
          priceMedium: addPriceMedium,
          priceLarge: addPriceLarge
        }) 
      });
      
      if(res.ok) {
        setIsAdding(false);
        setDesignName("");
        setAddPriceSmall("0"); setAddPriceMedium("0"); setAddPriceLarge("0");
        setSelectedFile(null);
        fetchDesigns();
      }
    } catch (e) { 
      setErrorModal({
        show: true,
        message: isArabic ? "حدث خطأ أثناء الرفع" : "Erreur lors du téléchargement"
      });
    } 
    finally { setUploading(false); }
  };

  const openEditModal = (design: Design) => {
    setEditingDesign(design);
    setEditName(design.name || "");
    setEditPriceSmall(design.priceSmall?.toString() || "0");
    setEditPriceMedium(design.priceMedium?.toString() || "0");
    setEditPriceLarge(design.priceLarge?.toString() || "0");
  };

  const handleUpdateDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDesign) return;
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id: editingDesign.id, 
          name: editName,
          priceSmall: editPriceSmall,
          priceMedium: editPriceMedium,
          priceLarge: editPriceLarge
        }) 
      });

      if (res.ok) {
        const updatedData = await res.json();
        setDesigns(prev => prev.map(d => d.id === editingDesign.id ? { ...d, ...updatedData } : d));
        setEditingDesign(null);
      }
    } catch (error) { alert("Erreur de mise à jour"); }
  };

  const toggleApproval = async (id: string, currentStatus: boolean) => {
    setDesigns(prev => prev.map(d => d.id === id ? { ...d, approved: !currentStatus } : d));
    await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, approved: !currentStatus })
    });
  };

  // --- 🔥 NOUVEAU : Fonction de confirmation de suppression ---
  const confirmDeleteDesign = async () => {
    if (!designToDelete) return;
    setIsDeleting(true);

    const previousDesigns = [...designs];
    // Optimistic Update
    setDesigns(prev => prev.filter(d => d.id !== designToDelete));

    try {
      const res = await fetch(`/api/admin/submissions?id=${designToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setDesignToDelete(null);
    } catch (error) {
      alert("Erreur lors de la suppression");
      setDesigns(previousDesigns); // Revert
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtering Logic
  const filteredDesigns = designs.filter(d => {
    // @ts-ignore
    const myId = session?.user?.id;
    const matchesTab = 
      activeTab === "ALL" ? true :
      activeTab === "ADMIN" ? d.userId === myId :
      d.userId !== myId;

    const matchesSearch = (d.name || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesTab && matchesSearch;
  });

  // Modal Animation Variants
  const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring" as const, duration: 0.4 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#f9f8f4] dark:bg-black"><Loader2 className="animate-spin text-green-600 w-10 h-10"/></div>;

  return (
    <div className={`pt-28 px-4 md:px-8 pb-20 max-w-7xl mx-auto min-h-screen bg-[#f9f8f4] dark:bg-black ${isArabic ? 'font-cairo' : ''}`}>
      
      {/* Back Button */}
      <button 
        onClick={() => router.push(`/${lang}/admin`)}
        className="mb-6 flex items-center gap-2 text-gray-500 hover:text-[#14532d] dark:text-gray-400 dark:hover:text-white transition-colors font-bold text-sm"
      >
        <ArrowLeft size={18} />
        {dict.back_to_admin}
      </button>

      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#14532d] dark:text-white flex items-center gap-2">
              <ImageIcon className="text-green-600"/> {dict.title}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">{dict.subtitle}</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)} 
            className="px-6 py-3 bg-[#14532d] text-white rounded-xl font-bold flex gap-2 shadow-lg hover:bg-green-800 transition-all hover:-translate-y-0.5"
          >
            <UploadCloud size={20}/> {dict.btn_add}
          </button>
      </div>

       {/* Controls Bar (Tabs + Search) */}
       <div className="flex flex-col md:flex-row gap-4 mb-8">
         {/* Tabs */}
         <div className="flex bg-white dark:bg-[#1a1a1a] p-1.5 rounded-xl w-full md:w-fit shadow-sm border border-gray-100 dark:border-white/10 overflow-x-auto">
             <button onClick={() => setActiveTab("ALL")} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab==="ALL"?"bg-gray-900 text-white dark:bg-white dark:text-black":"text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5"}`}>
               <Filter size={16}/> {dict.tab_all}
             </button>
             <button onClick={() => setActiveTab("ADMIN")} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab==="ADMIN"?"bg-[#14532d] text-white":"text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5"}`}>
               <FolderOpen size={16}/> {dict.tab_library}
             </button>
             <button onClick={() => setActiveTab("USER")} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab==="USER"?"bg-blue-600 text-white":"text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5"}`}>
               <Users size={16}/> {dict.tab_submissions}
             </button>
         </div>

         {/* Search */}
         <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder={dict.search_placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1a1a1a] focus:ring-2 focus:ring-green-500/50 outline-none"
            />
         </div>
       </div>

       {/* Designs Grid */}
       {filteredDesigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <FolderOpen size={48} className="opacity-20 mb-4"/>
            <p>{dict.no_designs}</p>
          </div>
       ) : (
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredDesigns.map((design) => (
            <motion.div 
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              key={design.id} 
              className="bg-white dark:bg-[#1a1a1a] border dark:border-white/10 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-green-900/10 transition-all group"
            >
               <div className="aspect-square relative p-6 bg-[url('/transparent-bg.png')] bg-gray-50 dark:bg-white/5 flex items-center justify-center">
                 <Image src={design.image} alt="" fill className="object-contain p-2 transition-transform duration-500 group-hover:scale-110"/>
                 
                 {/* Price Overlay */}
                 <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-md text-white text-[10px] px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                   <div className="flex gap-3 font-mono">
                      <span>S:{design.priceSmall}</span>
                      <span>M:{design.priceMedium}</span>
                      <span>L:{design.priceLarge}</span>
                   </div>
                 </div>
  
                 {/* Status Badge */}
                 <div className={`absolute top-3 left-3 text-[10px] px-2.5 py-1 rounded-full font-bold shadow-sm flex items-center gap-1 ${design.approved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'}`}>
                   {design.approved ? <CheckCircle2 size={10}/> : <Loader2 size={10} className="animate-spin"/>}
                   {design.approved ? dict.status_approved : dict.status_pending}
                 </div>
               </div>
  
               <div className="p-4 border-t border-gray-100 dark:border-white/5">
                  <div className="flex justify-between items-start mb-3">
                    <div className="truncate pr-2">
                        <h4 className="font-bold text-sm truncate dark:text-white" title={design.name || ""}>{design.name || "Sans nom"}</h4>
                        {/* @ts-ignore */}
                        <p className="text-[10px] text-gray-400 font-medium">{design.userId === session?.user?.id ? dict.owner_me : dict.owner_client}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => toggleApproval(design.id, design.approved)} 
                      title={design.approved ? "Désapprouver" : "Approuver"}
                      className={`flex-1 py-2 rounded-lg flex justify-center items-center transition-colors ${design.approved ? "bg-gray-100 hover:bg-gray-200 text-gray-500 dark:bg-white/10 dark:hover:bg-white/20" : "bg-green-50 hover:bg-green-100 text-green-600 dark:bg-green-900/20 dark:hover:bg-green-900/40"}`}
                    >
                      {design.approved ? <XCircle size={16}/> : <CheckCircle2 size={16}/>}
                    </button>
                    <button 
                      onClick={() => openEditModal(design)} 
                      className="flex-1 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 dark:text-blue-400 flex justify-center transition-colors"
                    >
                      <Edit3 size={16}/>
                    </button>
                    {/* 🔥 Update: Bouton Suppression ouvre le modal */}
                    <button 
                      onClick={() => setDesignToDelete(design.id)} 
                      className="flex-1 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:text-red-400 flex justify-center transition-colors"
                    >
                      <Trash2 size={16}/>
                    </button>
                  </div>
               </div>
            </motion.div>
          ))}
         </div>
       )}

      {/* --- ADD MODAL --- */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAdding(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
             
             <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="relative w-full max-w-md bg-white dark:bg-[#1a1a1a] p-6 rounded-3xl shadow-2xl border dark:border-white/10 overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-xl dark:text-white flex items-center gap-2"><UploadCloud size={24} className="text-green-600"/> {dict.form_add_title}</h3>
                   <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-full dark:hover:bg-white/10 dark:text-gray-400"><X size={20}/></button>
                </div>
                
                <form onSubmit={handleAddDesign} className="space-y-5">
                  <div>
                     <label className="text-xs font-bold block mb-1.5 text-gray-600 dark:text-gray-400">{dict.label_image}</label>
                     <div className="relative w-full h-32 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-xl flex flex-col items-center justify-center bg-gray-50 dark:bg-white/5 hover:bg-gray-100 transition-colors cursor-pointer group">
                        <input type="file" accept="image/png,image/jpeg" onChange={e=>setSelectedFile(e.target.files?.[0]||null)} className="absolute inset-0 opacity-0 cursor-pointer z-10" required/>
                        <div className="flex flex-col items-center text-gray-400 group-hover:text-green-600">
                           {selectedFile ? <CheckCircle2 size={32} className="text-green-600 mb-2"/> : <UploadCloud size={32} className="mb-2"/>}
                           <span className="text-xs font-medium">{selectedFile ? selectedFile.name : "Cliquez pour uploader"}</span>
                        </div>
                     </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1.5 text-gray-600 dark:text-gray-400">{dict.label_name}</label>
                    <input type="text" value={designName} onChange={e=>setDesignName(e.target.value)} className="w-full p-3.5 border border-gray-200 dark:border-white/10 rounded-xl bg-gray-50 dark:bg-black/20 dark:text-white focus:ring-2 focus:ring-green-500/20 outline-none transition-all" required/>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                     <label className="text-xs font-bold block mb-3 text-gray-600 dark:text-gray-400">{dict.label_prices}</label>
                     <div className="grid grid-cols-3 gap-3">
                        <div className="text-center">
                          <span className="text-[10px] text-gray-500 mb-1 block uppercase font-bold">{dict.size_small}</span>
                          <input type="number" value={addPriceSmall} onChange={e => setAddPriceSmall(e.target.value)} className="w-full p-2 border rounded-lg text-center font-mono text-sm dark:bg-black/20 dark:text-white dark:border-white/10"/>
                        </div>
                        <div className="text-center">
                          <span className="text-[10px] text-gray-500 mb-1 block uppercase font-bold">{dict.size_medium}</span>
                          <input type="number" value={addPriceMedium} onChange={e => setAddPriceMedium(e.target.value)} className="w-full p-2 border rounded-lg text-center font-mono text-sm dark:bg-black/20 dark:text-white dark:border-white/10"/>
                        </div>
                        <div className="text-center">
                          <span className="text-[10px] text-gray-500 mb-1 block uppercase font-bold">{dict.size_large}</span>
                          <input type="number" value={addPriceLarge} onChange={e => setAddPriceLarge(e.target.value)} className="w-full p-2 border rounded-lg text-center font-mono text-sm dark:bg-black/20 dark:text-white dark:border-white/10"/>
                        </div>
                     </div>
                  </div>

                  <button disabled={uploading} className="w-full py-3.5 bg-[#14532d] text-white font-bold rounded-xl hover:bg-green-800 transition-colors shadow-lg shadow-green-900/20 flex justify-center items-center gap-2">
                     {uploading ? <Loader2 className="animate-spin"/> : <CheckCircle2 size={18}/>}
                     {uploading ? dict.loading : dict.btn_save}
                  </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- EDIT MODAL --- */}
      <AnimatePresence>
        {editingDesign && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingDesign(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
             
             <motion.div variants={modalVariants} initial="hidden" animate="visible" exit="exit" className="relative w-full max-w-md bg-white dark:bg-[#1a1a1a] p-6 rounded-3xl shadow-2xl border dark:border-white/10">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-xl dark:text-white flex items-center gap-2"><Edit3 size={24} className="text-blue-600"/> {dict.form_edit_title}</h3>
                   <button onClick={() => setEditingDesign(null)} className="p-2 hover:bg-gray-100 rounded-full dark:hover:bg-white/10 dark:text-gray-400"><X size={20}/></button>
                </div>
                
                <form onSubmit={handleUpdateDesign} className="space-y-5">
                   <div>
                     <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1.5">{dict.label_name}</label>
                     <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-3.5 border border-gray-200 dark:border-white/10 rounded-xl bg-gray-50 dark:bg-black/20 dark:text-white focus:ring-2 focus:ring-blue-500/20 outline-none"/>
                   </div>

                   <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                     <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-3">{dict.label_prices}</label>
                     <div className="grid grid-cols-3 gap-3">
                       <div className="text-center">
                         <label className="text-[10px] font-bold text-gray-500 mb-1 block uppercase">{dict.size_small}</label>
                         <input type="number" value={editPriceSmall} onChange={e => setEditPriceSmall(e.target.value)} className="w-full p-2 border rounded-lg text-center dark:bg-black/20 dark:text-white dark:border-white/10 font-mono"/>
                       </div>
                       <div className="text-center">
                         <label className="text-[10px] font-bold text-gray-500 mb-1 block uppercase">{dict.size_medium}</label>
                         <input type="number" value={editPriceMedium} onChange={e => setEditPriceMedium(e.target.value)} className="w-full p-2 border rounded-lg text-center dark:bg-black/20 dark:text-white dark:border-white/10 font-mono"/>
                       </div>
                       <div className="text-center">
                         <label className="text-[10px] font-bold text-gray-500 mb-1 block uppercase">{dict.size_large}</label>
                         <input type="number" value={editPriceLarge} onChange={e => setEditPriceLarge(e.target.value)} className="w-full p-2 border rounded-lg text-center dark:bg-black/20 dark:text-white dark:border-white/10 font-mono"/>
                       </div>
                     </div>
                   </div>

                   <button type="submit" className="w-full py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20 flex justify-center items-center gap-2">
                     <Edit3 size={18}/> {dict.btn_update}
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- 🔥 NEW: DELETE CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {designToDelete && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDesignToDelete(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white dark:bg-[#1a1a1a] rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-red-100 dark:border-red-900/30 text-center">
              
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <AlertTriangle size={32} />
              </div>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {dict.delete_modal_title || "Supprimer ?"}
              </h3>
              
              <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">
                {dict.delete_modal_desc || "Cette action est irréversible."}
              </p>

              <div className="flex gap-3">
                <button onClick={() => setDesignToDelete(null)} className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 font-bold text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  {dict.btn_cancel || "Annuler"}
                </button>
                <button onClick={confirmDeleteDesign} disabled={isDeleting} className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20 flex items-center justify-center gap-2">
                  {isDeleting ? <Loader2 className="animate-spin" size={18}/> : <Trash2 size={18}/>}
                  {dict.btn_confirm_delete || "Supprimer"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
          {/* --- 🔥 ERROR POPUP MODAL 🔥 --- */}
      <AnimatePresence>
        {errorModal.show && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            {/* الخلفية المظللة */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setErrorModal({ show: false, message: "" })}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            {/* النافذة */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }} 
              className="relative bg-white dark:bg-[#1a1a1a] rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-red-100 dark:border-red-900/30 text-center"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <AlertTriangle size={32} />
              </div>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {isArabic ? "تنبيه" : "Attention"}
              </h3>
              
              <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">
                {errorModal.message}
              </p>

              <button 
                onClick={() => setErrorModal({ show: false, message: "" })}
                className="w-full py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20"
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