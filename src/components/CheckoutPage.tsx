// src\components\CheckoutPage.tsx
"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { 
  CheckCircle2, Loader2, MapPin, Building2, Home, User, 
  ChevronDown, Package, Layers, Palette, Phone, ArrowRight,
  Truck, ShieldCheck, Wallet, Info
} from "lucide-react";
import Link from "next/link";
import { WILAYAS, COMMUNES } from "@/data/algeria_data";

interface CheckoutPageProps {
  dict: any;
  lang: string;
}

export default function CheckoutPage({ dict, lang }: CheckoutPageProps) {
  const isArabic = lang === "ar";
  const checkoutDict = dict?.CheckoutPage || {};
  
  const { items, cartTotal, clearCart } = useCart();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedWilayaId, setSelectedWilayaId] = useState("");
  const [filteredBaladias, setFilteredBaladias] = useState<any[]>([]);

  // تحسين المسميات
  const sizeLabels: Record<string, string> = {
    Small: isArabic ? "S - صغير" : "S - Petit",
    Medium: isArabic ? "M - متوسط" : "M - Moyen",
    Large: isArabic ? "L - كبير" : "L - Grand"
  };

  const [formData, setFormData] = useState({
    name: "",
    phone1: "",
    phone2: "",
    wilaya: "", 
    deliveryType: "HOME",
    baladia: "",
    address: "", 
    notes: ""
  });

  // --- Handlers ---
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^[a-zA-Z\s\u0600-\u06FF]*$/.test(val)) setFormData({ ...formData, name: val });
  };

  const handlePhoneChange = (key: "phone1" | "phone2", val: string) => {
    if (!/^\d*$/.test(val)) return;
    if (val.length > 0 && val[0] !== "0") return;
    if (val.length <= 10) setFormData(prev => ({ ...prev, [key]: val }));
  };

  const handleWilayaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const wId = e.target.value;
    setSelectedWilayaId(wId);
    const selectedWilayaObj = WILAYAS.find(w => w.id === wId);
    setFormData(prev => ({
      ...prev, 
      wilaya: selectedWilayaObj ? `${selectedWilayaObj.code} - ${selectedWilayaObj.name}` : "",
      baladia: "" 
    }));
    setFilteredBaladias(wId ? COMMUNES.filter(c => c.wilaya_id === wId) : []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.phone1.length !== 10) return alert(checkoutDict.phone_error);

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(i => ({ 
            productId: i.id, 
            quantity: i.quantity, 
            price: i.price,
            design: i.design ? { ...i.design, printSize: i.printSize } : undefined
          })),
          details: formData,
          total: cartTotal
        })
      });

      if (res.ok) {
        clearCart();
        setShowSuccessModal(true);
        setTimeout(() => router.push(`/${lang}/products`), 4000);
      } else {
        alert(checkoutDict.order_error);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (amount: number) => new Intl.NumberFormat(isArabic ? 'ar-DZ' : 'fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 }).format(amount);

  if (items.length === 0 && !showSuccessModal) return null;

  return (
    <div className="pt-24 pb-32 md:pt-32 px-4 md:px-8 max-w-7xl mx-auto min-h-screen bg-gray-50 dark:bg-black font-sans transition-colors relative selection:bg-green-100 dark:selection:bg-green-900/30">
      
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-[#1a1a1a] rounded-[2.5rem] shadow-2xl p-8 max-w-md w-full text-center flex flex-col items-center gap-6 animate-in zoom-in-95 border border-white/20 dark:border-white/5 relative overflow-hidden">
            {/* Confetti Effect Background (Optional CSS) */}
            <div className="absolute inset-0 bg-green-50/50 dark:bg-green-900/10 pointer-events-none"/>
            
            <div className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mb-2 shadow-lg shadow-green-500/30 animate-bounce relative z-10">
              <CheckCircle2 size={48} strokeWidth={2.5} />
            </div>

            <div className="space-y-2 relative z-10">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                {checkoutDict.success_title}
              </h2>
              <p className="text-gray-500 dark:text-gray-300 font-medium leading-relaxed px-4">
                {checkoutDict.success_message}
              </p>
            </div>

            <Link 
              href={`/${lang}/products`}
              className="w-full py-4 bg-[#14532d] text-white font-bold rounded-2xl hover:bg-green-800 transition-all shadow-xl shadow-green-900/20 flex items-center justify-center gap-2 active:scale-95 relative z-10"
            >
              {checkoutDict.back_to_shop} <ArrowRight size={20}/>
            </Link>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2 flex items-center justify-center gap-3">
          <Wallet className="text-[#14532d] dark:text-green-500"/> {checkoutDict.page_title}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
          {checkoutDict.secure_checkout_subtitle || "Paiement sécurisé et livraison rapide"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* === LEFT: Forms (lg:col-span-7) === */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Contact Info */}
          <div className="bg-white dark:bg-[#121212] p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-white/5">
            <h2 className="font-bold text-lg md:text-xl mb-6 flex items-center gap-3 text-gray-900 dark:text-white">
              <span className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center text-sm font-black">1</span>
              {checkoutDict.contact_info}
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block uppercase tracking-wide ml-1">
                  {checkoutDict.full_name}
                </label>
                <div className="relative group">
                   <User className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors`} size={20}/>
                   <input 
                     type="text" 
                     placeholder={checkoutDict.name_placeholder} 
                     required
                     className={`w-full ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-black outline-none transition-all font-semibold placeholder:text-gray-400`}
                     value={formData.name}
                     onChange={handleNameChange}
                   />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                   <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block uppercase tracking-wide ml-1">
                     {checkoutDict.phone1_label}
                   </label>
                   <div className="relative group">
                     <Phone className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors`} size={20}/>
                     <input 
                       type="tel" 
                       placeholder="0*********" 
                       required maxLength={10}
                       className={`w-full ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-black outline-none transition-all font-semibold placeholder:text-gray-400 tracking-widest`}
                       value={formData.phone1}
                       onChange={(e) => handlePhoneChange("phone1", e.target.value)}
                     />
                   </div>
                </div>
                <div>
                   <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block uppercase tracking-wide ml-1">
                     {checkoutDict.phone2_label}
                   </label>
                   <div className="relative group">
                     <Phone className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors`} size={20}/>
                     <input 
                       type="tel" 
                       placeholder="0*********" 
                       maxLength={10}
                       className={`w-full ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-4 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-blue-500/20 focus:bg-white dark:focus:bg-black outline-none transition-all font-semibold placeholder:text-gray-400 tracking-widest`}
                       value={formData.phone2}
                       onChange={(e) => handlePhoneChange("phone2", e.target.value)}
                     />
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Delivery Info */}
          <div className="bg-white dark:bg-[#121212] p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-white/5">
            <h2 className="font-bold text-lg md:text-xl mb-6 flex items-center gap-3 text-gray-900 dark:text-white">
              <span className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 flex items-center justify-center text-sm font-black">2</span>
              {checkoutDict.delivery_info}
            </h2>
            
            {/* Delivery Type Selector */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <button 
                type="button"
                onClick={() => setFormData({...formData, deliveryType: "HOME"})}
                className={`p-5 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${formData.deliveryType === "HOME" ? "border-[#14532d] bg-green-50/50 dark:bg-green-900/10 text-[#14532d] dark:text-green-400 shadow-sm" : "border-transparent bg-gray-50 dark:bg-[#1a1a1a] text-gray-500 hover:bg-gray-100 dark:hover:bg-[#252525]"}`}
              >
                <Home size={28} /> 
                <span className="font-bold text-sm">{checkoutDict.home_delivery}</span>
              </button>
              <button 
                type="button"
                onClick={() => setFormData({...formData, deliveryType: "OFFICE"})}
                className={`p-5 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${formData.deliveryType === "OFFICE" ? "border-[#14532d] bg-green-50/50 dark:bg-green-900/10 text-[#14532d] dark:text-green-400 shadow-sm" : "border-transparent bg-gray-50 dark:bg-[#1a1a1a] text-gray-500 hover:bg-gray-100 dark:hover:bg-[#252525]"}`}
              >
                <Building2 size={28} /> 
                <span className="font-bold text-sm">{checkoutDict.office_delivery}</span>
              </button>
            </div>

            <div className="space-y-5">
              {/* Wilaya Select */}
              <div className="relative group">
                <select 
                  className={`w-full py-4 px-5 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-green-500/20 outline-none appearance-none cursor-pointer font-semibold transition-all ${isArabic ? 'text-right' : 'text-left'}`}
                  onChange={handleWilayaChange}
                  value={selectedWilayaId}
                  required
                >
                  <option value="">{checkoutDict.select_wilaya}</option>
                  {WILAYAS.map(w => (
                    <option key={w.id} value={w.id}>{w.code} - {w.name}</option>
                  ))}
                </select>
                <ChevronDown className={`absolute ${isArabic ? 'left-5' : 'right-5'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-green-600 transition-colors`} size={20} />
              </div>

              {formData.deliveryType === "HOME" ? (
                <div className="space-y-5 animate-in fade-in slide-in-from-top-2">
                  <div className="relative group">
                    <select 
                      className={`w-full py-4 px-5 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-green-500/20 outline-none appearance-none cursor-pointer font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isArabic ? 'text-right' : 'text-left'}`}
                      onChange={e => setFormData({...formData, baladia: e.target.value})}
                      value={formData.baladia}
                      disabled={!selectedWilayaId}
                      required
                    >
                      <option value="">{checkoutDict.select_commune}</option>
                      {filteredBaladias.map(c => (
                        <option key={c.id} value={c.name}>{c.name} ({c.ar_name})</option>
                      ))}
                    </select>
                    <ChevronDown className={`absolute ${isArabic ? 'left-5' : 'right-5'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-hover:text-green-600 transition-colors`} size={20} />
                  </div>

                  <textarea 
                    placeholder={checkoutDict.address_placeholder}
                    required
                    className={`w-full p-5 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-green-500/20 outline-none min-h-[100px] font-medium resize-none transition-all placeholder:text-gray-400 ${isArabic ? 'text-right' : 'text-left'}`}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
              ) : (
                <div className="p-5 bg-yellow-50 dark:bg-yellow-900/10 text-yellow-800 dark:text-yellow-200 rounded-2xl text-sm border border-yellow-100 dark:border-yellow-900/20 flex gap-3 animate-in fade-in">
                  <Info size={24} className="shrink-0"/>
                  <p className="leading-relaxed font-medium">{checkoutDict.delivery_note}</p>
                </div>
              )}
              
              <textarea 
                  placeholder={checkoutDict.notes_placeholder}
                  className={`w-full p-5 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-green-500/20 outline-none min-h-[100px] font-medium resize-none transition-all placeholder:text-gray-400 ${isArabic ? 'text-right' : 'text-left'}`}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* === RIGHT: Order Summary (lg:col-span-5) === */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-[#121212] p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-white/5 sticky top-32">
            <h2 className="font-bold text-xl mb-8 flex items-center gap-3 text-gray-900 dark:text-white">
              <span className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center text-sm font-black">3</span>
              {checkoutDict.order_details}
            </h2>
            
            <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {items.map((item, index) => {
                const itemPrice = item.price;
                const designPrice = item.design?.price || 0;
                const totalItemPrice = itemPrice * item.quantity;
                const totalDesignPrice = designPrice * item.quantity;
                const grandTotalLine = totalItemPrice + totalDesignPrice;

                return (
                  <div key={`${item.id}-${index}`} className="pb-5 border-b border-dashed border-gray-200 dark:border-white/10 last:border-0">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">{item.name}</h3>
                      <span className="text-[10px] bg-gray-100 dark:bg-white/10 px-2 py-1 rounded-md font-bold text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        x{item.quantity}
                      </span>
                    </div>

                    <div className="text-xs font-medium space-y-2 text-gray-500 dark:text-gray-400">
                      <div className="flex justify-between">
                        <span>{checkoutDict.base_product}</span>
                        <span>{formatPrice(totalItemPrice)}</span>
                      </div>

                      {item.design && (
                        <div className="bg-gray-50 dark:bg-white/5 p-3 rounded-xl space-y-1.5 border border-gray-100 dark:border-white/5">
                           <div className="flex items-center justify-between text-purple-600 dark:text-purple-400">
                              <span className="flex items-center gap-1.5 font-bold"><Palette size={12}/> Design</span>
                              <span className="font-mono font-bold text-[10px] bg-purple-50 dark:bg-purple-900/20 px-1.5 py-0.5 rounded text-purple-700 dark:text-purple-300">{item.design.name || checkoutDict.custom_design}</span>
                           </div>
                           
                           {item.printSize && (
                               <div className="flex items-center justify-between text-blue-600 dark:text-blue-400">
                                  <span className="flex items-center gap-1.5 font-bold"><Layers size={12}/> {checkoutDict.size_label}</span>
                                  <span className="font-mono font-bold text-[10px] bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded text-blue-700 dark:text-blue-300">{sizeLabels[item.printSize] || item.printSize}</span>
                               </div>
                           )}

                           <div className="flex justify-between pt-1 mt-1 border-t border-dashed border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold">
                              <span>+ {checkoutDict.cost_label}</span>
                              <span>{designPrice > 0 ? formatPrice(totalDesignPrice) : checkoutDict.free}</span>
                           </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl p-5 mb-6 border border-gray-100 dark:border-white/5">
              <div className="flex justify-between items-center mb-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-2"><Truck size={16}/> {checkoutDict.delivery}</span>
                <span className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-bold uppercase tracking-wide">
                  {checkoutDict.calculated_after}
                </span>
              </div>
              <div className="flex justify-between items-center border-t border-dashed border-gray-200 dark:border-white/10 pt-3">
                <span className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
                  {checkoutDict.total_to_pay}
                </span>
                <span className="text-2xl font-black text-[#14532d] dark:text-green-400 tracking-tight">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-[#14532d] text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-green-800 transition-all shadow-xl shadow-green-900/20 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 group"
            >
              {loading ? <Loader2 className="animate-spin" size={24}/> : <CheckCircle2 size={24} className="group-hover:scale-110 transition-transform"/>} 
              <span className="text-lg">{checkoutDict.confirm_order}</span>
            </button>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-gray-400 bg-gray-50 dark:bg-white/5 py-2.5 rounded-xl">
              <ShieldCheck size={14}/> {checkoutDict.cod_info}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}