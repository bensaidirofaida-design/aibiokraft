"use client";

import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import { ChangeEvent, useEffect, useState } from "react";
import { 
  User, Package, Palette, Settings, LogOut, 
  Trash2, Camera, UploadCloud, Save, Key, 
  Loader2, Mail, LayoutGrid, List
} from "lucide-react";

// --- Types ---
type Design = {
  id: string;
  name?: string;
  image: string;
  approved: boolean;
};

type OrderItem = {
  id: string;
  quantity: number;
  price: number;
  product: { name: string; images: string };
  design?: { name: string; image: string };
};

type Order = {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

type UserProfile = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  orders: Order[];
  designs: Design[];
};

// --- Props Interface ---
interface ProfilePageProps {
  dict: any;
  lang: string;
}

// --- Helper: Parse Images ---
const getProductImage = (imgString: string) => {
  try {
    const parsed = JSON.parse(imgString);
    return Array.isArray(parsed) ? parsed[0] : imgString;
  } catch {
    return imgString || "/placeholder.png";
  }
};

// --- Helper: Format Arabic Date ---
const formatArabicDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.toLocaleDateString('ar-DZ', { month: 'long' });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

// --- Helper: Format French Date ---
const formatFrenchDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-FR', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
};

// --- Helper: Translate Order Status ---
const translateStatus = (status: string, dict: any, isArabic: boolean) => {
  switch (status) {
    case "PENDING":
      return dict.status_pending || (isArabic ? "قيد الانتظار" : "En attente");
    case "PROCESSING":
      return dict.status_processing || (isArabic ? "قيد المعالجة" : "En traitement");
    case "SHIPPED":
      return dict.status_shipped || (isArabic ? "تم الشحن" : "Expediee");
    case "DELIVERED":
      return dict.status_delivered || (isArabic ? "تم التسليم" : "Livree");
    case "CANCELLED":
      return dict.status_cancelled || (isArabic ? "ملغاة" : "Annulee");
    default:
      return status;
  }
};

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-700";
    case "PROCESSING":
      return "bg-blue-100 text-blue-700";
    case "SHIPPED":
      return "bg-indigo-100 text-indigo-700";
    case "DELIVERED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function ProfilePage({ dict, lang }: ProfilePageProps) {
  const isArabic = lang === "ar";
  const profileDict = dict?.ProfilePage || {};
  
  const { data: session, update: updateSession } = useSession();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // States for Editing
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  // Tabs
  const [activeTab, setActiveTab] = useState<"orders" | "designs" | "settings">("orders");

  // Fetch Data
  useEffect(() => {
    if (!session) return;
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          setNewName(data.name || "");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [session]);

  // --- Handlers ---

  // 1. Update Name
  const handleUpdateName = async () => {
    if (!newName.trim()) return;
    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      if (res.ok) {
        alert(profileDict.name_updated || "Nom mis à jour !");
        updateSession({ name: newName });
      }
    } catch (e) { alert(profileDict.error_generic || "Erreur"); }
  };

  // 2. Update Password
  const handleChangePassword = async () => {
    if (!newPassword) return;
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      if (res.ok) {
        alert(profileDict.password_updated || "Mot de passe modifié !");
        setNewPassword("");
      }
    } catch (e) { alert(profileDict.error_generic || "Erreur"); }
  };

  // 3. Upload/Change Image
  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploadingImg(true);
    
    try {
      const formData = new FormData();
      formData.append("file", e.target.files[0]);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      
      if (!uploadRes.ok) throw new Error("Upload failed");
      const { url } = await uploadRes.json();

      const updateRes = await fetch("/api/profile/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: url }),
      });

      if (updateRes.ok) {
        setUser(prev => prev ? { ...prev, image: url } : null);
        updateSession({ image: url });
      }
    } catch (err) {
      alert(profileDict.image_upload_error || "Erreur lors du changement de photo");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDeleteImage = async () => {
    if(!confirm(profileDict.delete_image_confirm || "Supprimer votre photo ?")) return;
    try {
      await fetch("/api/profile/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: null }),
      });
      setUser(prev => prev ? { ...prev, image: null } : null);
      updateSession({ image: null });
    } catch(e) {}
  }

  // 4. Delete Account
  const handleDeleteAccount = async () => {
    if (!confirm(profileDict.delete_account_confirm || "Êtes-vous sûr de vouloir supprimer votre compte définitivement ?")) return;
    try {
      const res = await fetch("/api/profile/delete", { method: "DELETE" });
      if (res.ok) signOut({ callbackUrl: "/" });
    } catch (e) { alert(profileDict.error_generic || "Erreur"); }
  };

  if (!session) return (
    <div className="h-screen flex items-center justify-center text-red-500 font-bold">
      {profileDict.login_required || "Veuillez vous connecter."}
    </div>
  );
  
  if (loading || !user) return (
    <div className="h-screen flex items-center justify-center bg-[#f9f8f4] dark:bg-black">
      <Loader2 className="animate-spin text-[#14532d]" size={40}/>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f9f8f4] dark:bg-black pt-28 pb-20 px-4 md:px-8 transition-colors">
      <div className="max-w-6xl mx-auto">
        
        {/* --- HEADER PROFILE --- */}
        <div className="bg-white dark:bg-[#121212] rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 dark:border-white/5 mb-8 flex flex-col md:flex-row items-center gap-8">
          
          {/* Avatar Section */}
          <div className="relative group">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white dark:border-[#1a1a1a] shadow-lg relative bg-gray-100 dark:bg-white/10">
              {user.image ? (
                <Image src={user.image} alt="Profile" fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <User size={60} />
                </div>
              )}
              {uploadingImg && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Loader2 className="animate-spin text-white"/>
                </div>
              )}
            </div>
            
            {/* Edit Actions */}
            <div className="absolute bottom-0 right-0 flex gap-2">
              <label className="p-2 bg-[#14532d] text-white rounded-full cursor-pointer hover:bg-green-700 transition-colors shadow-lg">
                <Camera size={18} />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploadingImg} />
              </label>
              {user.image && (
                <button onClick={handleDeleteImage} className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg">
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className={`flex-1 ${isArabic ? 'text-right' : 'text-center md:text-left'} space-y-2`}>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white capitalize">
              {user.name || profileDict.default_user || "Utilisateur"}
            </h1>
            <div className={`flex items-center ${isArabic ? 'justify-end md:justify-end' : 'justify-center md:justify-start'} gap-2 text-gray-500 dark:text-gray-400 font-medium bg-gray-100 dark:bg-white/5 w-fit px-4 py-1.5 rounded-full ${isArabic ? 'ml-auto md:ml-0' : 'mx-auto md:mx-0'}`}>
              <Mail size={16} /> {user.email}
            </div>
            <div className={`flex gap-4 ${isArabic ? 'justify-end md:justify-end' : 'justify-center md:justify-start'} mt-4`}>
              <div className={isArabic ? 'text-right' : 'text-center md:text-left'}>
                <span className="block font-black text-xl text-[#14532d] dark:text-green-400">{user.orders.length}</span>
                <span className="text-xs text-gray-400 uppercase font-bold">
                  {profileDict.orders_label || "Commandes"}
                </span>
              </div>
              <div className="w-px bg-gray-200 dark:bg-white/10"></div>
              <div className={isArabic ? 'text-right' : 'text-center md:text-left'}>
                <span className="block font-black text-xl text-[#14532d] dark:text-green-400">{user.designs.length}</span>
                <span className="text-xs text-gray-400 uppercase font-bold">
                  {profileDict.designs_label || "Designs"}
                </span>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button onClick={() => signOut({ callbackUrl: `/${lang}` })} className="px-6 py-3 bg-red-50 dark:bg-red-900/10 text-red-600 font-bold rounded-xl flex items-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors">
            <LogOut size={18} /> {profileDict.logout_button || "Déconnexion"}
          </button>
        </div>

        {/* --- TABS NAVIGATION --- */}
        <div className="flex overflow-x-auto gap-4 mb-8 pb-2 scrollbar-hide">
          {[
            { id: "orders", label: profileDict.tab_orders || "Mes Commandes", icon: Package },
            { id: "designs", label: profileDict.tab_designs || "Mes Designs", icon: Palette },
            { id: "settings", label: profileDict.tab_settings || "Paramètres", icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id 
                  ? "bg-[#14532d] text-white shadow-lg shadow-green-900/20" 
                  : "bg-white dark:bg-[#121212] text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5"
              }`}
            >
              <tab.icon size={18} /> {tab.label}
            </button>
          ))}
        </div>

        {/* --- CONTENT AREA --- */}
        
        {/* 1. ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {user.orders.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#121212] rounded-3xl border border-dashed border-gray-200 dark:border-white/10">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-bold">
                  {profileDict.no_orders || "Aucune commande pour le moment."}
                </p>
              </div>
            ) : (
              user.orders.map((order) => (
                <div key={order.id} className="bg-white dark:bg-[#121212] rounded-3xl p-6 border border-gray-100 dark:border-white/5 shadow-sm overflow-hidden">
                  {/* Order Header - Different layout for Arabic vs French */}
                  {isArabic ? (
                    // Arabic Layout
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 dark:border-white/10 pb-4 mb-4">
                      <div className="flex items-center gap-3 order-2 md:order-1">
                        <div className="flex flex-col items-start">
                          <span className="font-black text-xl text-[#14532d] dark:text-green-400">{order.total} DA</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold mt-1 ${getStatusBadgeClass(order.status)}`}>
                            {translateStatus(order.status, profileDict, isArabic)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-right order-1 md:order-2 md:text-right w-full md:w-auto">
                        <p className="text-xs text-gray-400 font-bold uppercase">
                          {profileDict.order_number_ar || "طلب"} #{order.id.slice(-6)}
                        </p>
                        <p className="text-sm font-medium text-gray-500">
                          {formatArabicDate(order.createdAt)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    // French Layout
                    <div className="flex flex-wrap justify-between items-center gap-4 border-b border-gray-100 dark:border-white/10 pb-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">
                          {profileDict.order_number || "Commande"} #{order.id.slice(-6)}
                        </p>
                        <p className="text-sm font-medium text-gray-500">
                          {formatFrenchDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(order.status)}`}>
                          {translateStatus(order.status, profileDict, isArabic)}
                        </span>
                        <span className="font-black text-xl text-[#14532d] dark:text-green-400">{order.total} DA</span>
                      </div>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className={`flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-3 rounded-xl ${isArabic ? 'flex-row-reverse' : ''}`}>
                        {/* Product Image */}
                        <div className={`relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 bg-white flex-shrink-0 ${isArabic ? 'order-2' : ''}`}>
                          <Image src={getProductImage(item.product.images)} alt={item.product.name} fill className="object-cover" />
                        </div>
                        
                        {/* Design Image (If Exists) */}
                        {item.design && (
                           <div className={`relative w-12 h-12 rounded-lg overflow-hidden border border-purple-200 bg-purple-50 flex-shrink-0 shadow-md z-10 ${
                             isArabic ? 'order-1 ml-0 mr-[-20px]' : 'ml-[-20px]'
                           }`}>
                             <Image src={item.design.image} alt="Design" fill className="object-contain p-1" />
                           </div>
                        )}

                        <div className={`flex-1 min-w-0 ${isArabic ? 'text-right pr-4 order-3' : 'text-left'}`}>
                          <h4 className="font-bold text-gray-900 dark:text-white truncate">{item.product.name}</h4>
                          <div className={`flex flex-wrap gap-2 mt-1 ${isArabic ? 'justify-end' : ''}`}>
                             {item.design && (
                               <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold">
                                 {isArabic ? (profileDict.custom_badge_ar || "مخصص") : (profileDict.custom_badge || "Personnalisé")}
                               </span>
                             )}
                             <span className="text-xs text-gray-500">
                               {isArabic ? (profileDict.quantity_label_ar || "الكمية:") : (profileDict.quantity_label || "Qté:")}{" "}
                               <span className="font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                             </span>
                          </div>
                        </div>
                        
                        <div className={`${isArabic ? 'text-left order-4' : 'text-right'}`}>
                           <span className="font-bold text-sm">{item.price * item.quantity} DA</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 2. DESIGNS TAB */}
        {activeTab === "designs" && (
          <div>
            {user.designs.length === 0 ? (
               <div className="text-center py-16 bg-white dark:bg-[#121212] rounded-3xl border border-dashed border-gray-200 dark:border-white/10">
                <Palette className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-bold">
                  {profileDict.no_designs || "Aucun design importé."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {user.designs.map((design) => (
                  <div key={design.id} className="bg-white dark:bg-[#121212] rounded-3xl p-4 border border-gray-100 dark:border-white/5 shadow-sm group">
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 dark:bg-black border border-gray-100 dark:border-white/5 mb-3">
                      <Image 
                        src={design.image} 
                        alt="Design" 
                        fill 
                        className="object-contain p-4 group-hover:scale-110 transition-transform duration-500" 
                      />
                    </div>
                    <div className={`text-center ${isArabic ? 'rtl' : ''}`}>
                      <p className="font-bold text-sm text-gray-800 dark:text-white truncate">
                        {design.name || profileDict.unnamed_design || "Sans nom"}
                      </p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold mt-1 inline-block ${
                        design.approved ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {design.approved ? 
                          (isArabic ? (profileDict.approved_status_ar || "تمت الموافقة") : (profileDict.approved_status || "Approuvé")) : 
                          (isArabic ? (profileDict.pending_status_ar || "قيد الانتظار") : (profileDict.pending_status || "En attente"))
                        }
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. SETTINGS TAB */}
        {activeTab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Update Info */}
            <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
              <h3 className="font-bold text-xl mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                <User className="text-[#14532d]" /> {isArabic ? (profileDict.info_section_ar || "المعلومات") : (profileDict.info_section || "Informations")}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                    {isArabic ? (profileDict.full_name_label_ar || "الاسم الكامل") : (profileDict.full_name_label || "Nom complet")}
                  </label>
                  <input 
                    type="text" 
                    value={newName} 
                    onChange={(e) => setNewName(e.target.value)} 
                    className={`w-full mt-1 p-4 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl font-bold outline-none focus:ring-2 focus:ring-green-500 ${isArabic ? 'text-right' : 'text-left'}`}
                    dir={isArabic ? 'rtl' : 'ltr'}
                  />
                </div>
                <button onClick={handleUpdateName} className="w-full py-3 bg-[#14532d] text-white font-bold rounded-xl hover:bg-green-800 transition-colors flex items-center justify-center gap-2">
                  <Save size={18} /> {isArabic ? (profileDict.save_button_ar || "حفظ") : (profileDict.save_button || "Enregistrer")}
                </button>
              </div>
            </div>

            {/* Security */}
            <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
              <h3 className="font-bold text-xl mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                <Key className="text-blue-600" /> {isArabic ? (profileDict.security_section_ar || "الأمان") : (profileDict.security_section || "Sécurité")}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">
                    {isArabic ? (profileDict.new_password_label_ar || "كلمة مرور جديدة") : (profileDict.new_password_label || "Nouveau mot de passe")}
                  </label>
                  <input 
                    type="password" 
                    value={newPassword} 
                    onChange={(e) => setNewPassword(e.target.value)} 
                    placeholder="••••••••"
                    className={`w-full mt-1 p-4 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl font-bold outline-none focus:ring-2 focus:ring-blue-500 ${isArabic ? 'text-right' : 'text-left'}`}
                    dir={isArabic ? 'rtl' : 'ltr'}
                  />
                </div>
                <button onClick={handleChangePassword} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                  <Save size={18} /> {isArabic ? (profileDict.change_password_button_ar || "تغيير كلمة المرور") : (profileDict.change_password_button || "Modifier mot de passe")}
                </button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="lg:col-span-2 bg-red-50 dark:bg-red-900/10 p-8 rounded-3xl border border-red-100 dark:border-red-900/20">
              <h3 className="font-bold text-xl mb-2 flex items-center gap-2 text-red-600">
                <Trash2 /> {isArabic ? (profileDict.danger_zone_ar || "منطقة الخطر") : (profileDict.danger_zone || "Zone de danger")}
              </h3>
              <p className={`text-sm text-gray-600 dark:text-gray-400 mb-6 ${isArabic ? 'text-right' : 'text-left'}`}>
                {isArabic ? 
                  (profileDict.danger_zone_desc_ar || "حذف حسابك نهائي وغير قابل للتراجع. جميع طلباتك وتصاميمك سيتم حذفها.") : 
                  (profileDict.danger_zone_desc || "La suppression de votre compte est irréversible. Toutes vos commandes et designs seront effacés.")
                }
              </p>
              <button onClick={handleDeleteAccount} className="px-6 py-3 bg-white dark:bg-black text-red-600 border-2 border-red-200 dark:border-red-900/30 font-bold rounded-xl hover:bg-red-600 hover:text-white hover:border-red-600 transition-all">
                {isArabic ? (profileDict.delete_account_button_ar || "حذف حسابي نهائياً") : (profileDict.delete_account_button || "Supprimer mon compte définitivement")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
