// src\components\ProductDetailsPage.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { 
  ShoppingCart, Star, Loader2, UploadCloud, 
  Palette, CheckCircle2, X, Package, 
  User, Info, ArrowRight, Send, Layers, ShieldCheck, ChevronLeft, Share2, Plus, Minus
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";

// --- Types ---
interface Design {
  id: string;
  name?: string;
  image: string;
  priceSmall: number;
  priceMedium: number;
  priceLarge: number;
  approved: boolean;
  userId: string;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    name: string | null;
    image: string | null;
  };
}

interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  images: string;
  description?: string;
  onSale?: boolean;
  available?: boolean;
  designEnabled?: boolean;
  category?: { name: string };
}

interface ProductDetailsPageProps {
  dict: any;
  lang: string;
}

export default function ProductDetailsPage({ dict, lang }: ProductDetailsPageProps) {
  const isArabic = lang === "ar";
  const productDict = dict?.ProductDetailsPage || {};
  
  const { id } = useParams();
  const { addToCart } = useCart();
  const { data: session } = useSession();
  
  // Data State
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [imagesList, setImagesList] = useState<string[]>([]);
  
  // Customization State
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [activeTab, setActiveTab] = useState<"LIBRARY" | "UPLOAD">("LIBRARY");
  const [printSize, setPrintSize] = useState<"Small" | "Medium" | "Large">("Small"); 

  // Upload State
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Default Prices
  const [defaultPrices, setDefaultPrices] = useState({
    small: 0,
    medium: 0,
    large: 0
  });

  // Quantity
  const [quantity, setQuantity] = useState(1);

  // UI States
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // --- Fetch Data ---
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [prodRes, designsRes, settingsRes] = await Promise.all([
          fetch(`/api/products/${id}`),
          fetch("/api/designs"),
          fetch("/api/settings")
        ]);

        const prodData = await prodRes.json();
        if (prodData.product) {
          setProduct(prodData.product);
          setReviews(prodData.reviews || []);
          let imgs = [];
          try { imgs = JSON.parse(prodData.product.images); } catch(e) { imgs = [prodData.product.images]; }
          if(!Array.isArray(imgs)) imgs = [imgs];
          setImagesList(imgs);
          setSelectedImage(imgs[0] || "/placeholder.png");
          if (prodData.product.designEnabled === false) {
            setShowCustomizer(false);
            setSelectedDesign(null);
          }
        }

        if (designsRes.ok) setDesigns(await designsRes.json());
        
        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          setDefaultPrices({
            small: settings.defaultPriceSmall || 0,
            medium: settings.defaultPriceMedium || 0,
            large: settings.defaultPriceLarge || 0
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const formatPrice = (p: number) => new Intl.NumberFormat(isArabic ? 'ar-DZ' : 'fr-DZ', { style: 'currency', currency: 'DZD', maximumFractionDigits: 0 }).format(p);

  // --- Calculations ---
  
  // دالة لحساب سعر التصميم الحالي بناءً على الحجم المختار
  const getCurrentDesignPrice = () => {
    if (!selectedDesign) return 0;
    if (printSize === "Small") return selectedDesign.priceSmall || 0;
    if (printSize === "Medium") return selectedDesign.priceMedium || 0;
    return selectedDesign.priceLarge || 0;
  };

  const calculateTotal = () => {
    if (!product) return 0;
    let total = product.price;
    if (product.designEnabled !== false && selectedDesign) {
      total += getCurrentDesignPrice();
    }
    return total;
  };

  // --- Handle Upload ---
  const handleUpload = async () => {
    if (!uploadFile) return;

    // 🔥 تصحيح المشكلة 413: التحقق من حجم الملف (4MB = 4 * 1024 * 1024)
    if (uploadFile.size > 4 * 1024 * 1024) {
      alert(isArabic ? "حجم الصورة كبير جداً (أقصى حد 4 ميجا)" : "L'image est trop volumineuse (Max 4MB)");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      
      if (!res.ok) {
        // إذا كان الخطأ من السيرفر
        if (res.status === 413) throw new Error("File too large");
        throw new Error("Erreur upload");
      }
      
      const { url } = await res.json();
      
      const newDesign: Design = {
        id: `temp-${Date.now()}`,
        image: url,
        priceSmall: defaultPrices.small,
        priceMedium: defaultPrices.medium,
        priceLarge: defaultPrices.large,
        approved: false,
        userId: session?.user?.email || "guest"
      };
      
      setSelectedDesign(newDesign);
      setActiveTab("LIBRARY"); 
    } catch (e: any) {
      if (e.message === "File too large") {
        alert(productDict.upload_error || "Image trop grande (Max 4MB)");
      } else {
        alert(productDict.upload_error || "Erreur lors du téléchargement");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    let designPrice = getCurrentDesignPrice();

    const designToAdd = product.designEnabled !== false ? selectedDesign : null;

    addToCart(product, quantity, designToAdd ? {
      image: selectedDesign.image,
      name: selectedDesign.name || "Design Personnalisé",
      price: designPrice, // ✅ إرسال السعر الصحيح للسلة
      id: selectedDesign.id.startsWith("temp") ? undefined : selectedDesign.id,
    } : undefined, 
    designToAdd ? printSize : undefined
    );
    
    setShowSuccessModal(true);
    setShowCustomizer(false);
    setTimeout(() => setShowSuccessModal(false), 4000);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return alert(productDict.login_to_review);
    if (!newComment.trim()) return alert(productDict.comment_required);

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, rating: newRating, comment: newComment })
      });

      if (res.ok) {
        const savedReview = await res.json();
        setReviews([savedReview, ...reviews]);
        setNewComment("");
        setNewRating(5);
      } else {
        alert(productDict.review_error);
      }
    } catch (e) { console.error(e); } 
    finally { setSubmittingReview(false); }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-black"><Loader2 className="animate-spin text-[#14532d]" size={40} /></div>;
  if (!product) return <div className="h-screen flex items-center justify-center text-xl font-bold">{productDict.product_not_found}</div>;

  return (
    <div className="min-h-screen bg-[#f9f8f4] dark:bg-black font-sans pb-32 pt-24 md:pt-8 selection:bg-green-100 dark:selection:bg-green-900/30">
      
      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <motion.div initial={{scale:0.9, opacity:0}} animate={{scale:1, opacity:1}} exit={{scale:0.9, opacity:0}} className="bg-white dark:bg-[#1a1a1a] rounded-[2rem] p-8 w-full max-w-sm relative z-10 shadow-2xl text-center border border-white/20 dark:border-white/5">
              <div className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/30 animate-bounce">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{productDict.success_title}</h3>
              <p className="text-gray-500 mb-8 font-medium">{productDict.success_message}</p>
              <div className="flex flex-col gap-3">
                <Link href={`/${lang}/cart`} className="w-full py-4 rounded-xl bg-[#14532d] text-white font-bold shadow-xl shadow-green-900/20 flex items-center justify-center gap-2 hover:bg-green-800 transition-all">{productDict.view_cart} <ArrowRight size={18}/></Link>
                <button onClick={() => setShowSuccessModal(false)} className="w-full py-4 rounded-xl bg-gray-100 dark:bg-white/5 font-bold text-gray-700 dark:text-white hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">{productDict.continue}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex justify-between items-center mb-8">
           <Link href={`/${lang}/products`} className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#14532d] transition-colors bg-white dark:bg-white/5 px-5 py-2.5 rounded-full shadow-sm hover:shadow-md">
             <ChevronLeft size={18}/> {productDict.back_to_products}
           </Link>
           <button className="p-2.5 rounded-full bg-white dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 transition-colors shadow-sm hover:shadow-md">
             <Share2 size={20}/>
           </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          
          {/* LEFT: Gallery */}
          <div className="space-y-6">
            <div className="relative aspect-square bg-white dark:bg-[#121212] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-white/5 group">
              <Image src={selectedImage} alt={product.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105" priority />
              
              {/* Design Overlay */}
              {product.designEnabled !== false && selectedDesign && (
                <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none opacity-90 mix-blend-multiply dark:mix-blend-normal">
                  <div className={`relative transition-all duration-300 border-2 border-dashed border-gray-400/50 rounded-xl ${printSize === 'Small' ? 'w-[25%]' : printSize === 'Medium' ? 'w-[50%]' : 'w-[75%]'}`}>
                    <Image src={selectedDesign.image} alt="design" width={500} height={500} className="w-full h-auto object-contain" />
                    {/* ✅ عرض سعر التصميم بوضوح */}
                    <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md text-white text-[10px] px-3 py-1.5 rounded-full whitespace-nowrap font-bold shadow-lg border border-white/20">
                        +{formatPrice(getCurrentDesignPrice())}
                    </span>
                  </div>
                </div>
              )}

              {product.onSale && (
                <span className="absolute top-5 left-5 bg-red-500 text-white px-4 py-1.5 rounded-full text-xs font-black shadow-lg uppercase tracking-wider animate-pulse">
                  {productDict.promo_badge}
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {imagesList.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x px-2">
                {imagesList.map((img, idx) => (
                  <button key={idx} onClick={() => setSelectedImage(img)} className={`snap-center relative w-24 h-24 rounded-2xl overflow-hidden border-2 flex-shrink-0 transition-all ${selectedImage === img ? 'border-[#14532d] shadow-lg scale-105 ring-2 ring-green-500/20' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                    <Image src={img} alt="thumb" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Info & Actions */}
          <div className="flex flex-col">
            <div className="mb-8">
               <div className="flex items-center justify-between mb-4">
                 <span className="bg-[#14532d]/10 dark:bg-green-900/20 text-[#14532d] dark:text-green-400 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                   <Layers size={14}/> {product.category?.name || productDict.general_category}
                 </span>
                 <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} size={14} className="text-yellow-400 fill-yellow-400"/>)}
                    <span className="text-xs font-bold text-gray-400 ml-1">({reviews.length})</span>
                 </div>
               </div>
               
               <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 leading-tight tracking-tight">{product.name}</h1>
               
               <div className="flex flex-wrap items-center gap-4 mb-6">
                 <div className="flex items-baseline gap-3">
                   <span className="text-4xl md:text-5xl font-black text-[#14532d] dark:text-green-400 tracking-tight">{formatPrice(calculateTotal())}</span>
                   {product.oldPrice && <span className="text-xl text-gray-400 line-through font-bold decoration-2">{formatPrice(product.oldPrice)}</span>}
                 </div>
                 {product.available ? (
                   <span className="flex items-center gap-2 text-xs font-bold text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-3 py-1.5 rounded-full border border-green-200 dark:border-green-800">
                     <span className="w-2.5 h-2.5 rounded-full bg-green-600 animate-pulse"/> {productDict.in_stock}
                   </span>
                 ) : (
                   <span className="text-xs font-bold text-red-600 bg-red-100 px-3 py-1.5 rounded-full border border-red-200">{productDict.out_of_stock}</span>
                 )}
               </div>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-[#121212] p-6 md:p-8 rounded-[2rem] border border-gray-100 dark:border-white/5 mb-8 shadow-sm">
               <h3 className="text-xs font-black text-gray-400 uppercase mb-4 flex items-center gap-2 tracking-[0.2em]">
                 <Info size={16}/> {productDict.description}
               </h3>
               <p className="text-base text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line font-medium">
                 {product.description || productDict.no_description}
               </p>
            </div>
            
            {/* Customization Section */}
            {product.designEnabled !== false && (
            <div className="mb-10">
               <div className="flex bg-white dark:bg-[#1a1a1a] p-2 rounded-[1.5rem] mb-6 shadow-sm border border-gray-100 dark:border-white/5">
                 <button onClick={() => {setShowCustomizer(false); setSelectedDesign(null);}} className={`flex-1 py-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${!showCustomizer ? 'bg-gray-100 dark:bg-[#252525] text-gray-900 dark:text-white shadow-inner' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}>
                   <Package size={20}/> {productDict.standard}
                 </button>
                 <button onClick={() => setShowCustomizer(true)} className={`flex-1 py-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${showCustomizer ? 'bg-[#14532d] text-white shadow-lg shadow-green-900/20' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}>
                   <Palette size={20}/> {productDict.customize}
                 </button>
               </div>

               <AnimatePresence mode="wait">
                 {showCustomizer && (
                   <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:"auto"}} exit={{opacity:0, height:0}} className="bg-white dark:bg-[#121212] border-2 border-dashed border-[#14532d]/30 dark:border-green-500/30 rounded-[2.5rem] p-6 md:p-8 overflow-hidden shadow-sm relative">
                      <div className="flex gap-8 mb-6 border-b border-gray-100 dark:border-white/5 pb-1">
                        {["LIBRARY", "UPLOAD"].map(tab => (
                          <button key={tab} onClick={() => setActiveTab(tab as any)} className={`text-xs font-bold pb-3 border-b-2 transition-all uppercase tracking-widest ${activeTab === tab ? 'border-[#14532d] text-[#14532d] dark:text-green-400 dark:border-green-400' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
                            {tab === "LIBRARY" ? productDict.library : productDict.upload_png}
                          </button>
                        ))}
                      </div>

                      {activeTab === "LIBRARY" ? (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                          {designs.map(d => (
                            <button key={d.id} onClick={() => setSelectedDesign(d)} className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all bg-gray-50 dark:bg-black group relative ${selectedDesign?.id === d.id ? 'border-[#14532d] ring-4 ring-green-500/10' : 'border-transparent hover:border-gray-200 dark:hover:border-white/10'}`}>
                              <div className="relative w-full h-full p-2">
                                <Image src={d.image} alt="design" fill className="object-contain" />
                              </div>
                              {/* ✅ عرض سعر التصميم */}
                              <span className="absolute bottom-0 left-0 right-0 bg-white/90 dark:bg-black/90 backdrop-blur-md text-[#14532d] dark:text-green-400 text-[10px] text-center py-1.5 font-bold border-t border-gray-100 dark:border-white/10">
                                +{d.priceSmall} DA
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-3xl cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-all group relative overflow-hidden">
                           <div className="w-16 h-16 bg-green-50 dark:bg-green-900/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                              <UploadCloud size={32} className="text-[#14532d] dark:text-green-400"/>
                           </div>
                           <span className="text-sm font-bold text-gray-600 dark:text-gray-300">{uploadFile ? uploadFile.name : productDict.click_to_upload}</span>
                           <span className="text-xs text-gray-400 mt-2 font-medium bg-white dark:bg-white/10 px-3 py-1 rounded-full">{productDict.png_recommended}</span>
                           <input type="file" hidden accept="image/png" onChange={e => setUploadFile(e.target.files?.[0] || null)} />
                           {uploadFile && (
                             <button onClick={(e) => {e.preventDefault(); handleUpload();}} className="absolute bottom-4 text-xs bg-[#14532d] text-white px-6 py-2 rounded-xl font-bold shadow-lg hover:bg-green-800 transition-colors z-20">
                               {uploading ? "..." : productDict.confirm}
                             </button>
                           )}
                        </label>
                      )}

                      {selectedDesign && (
                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/5">
                           <div className="flex justify-between items-center mb-4">
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{productDict.print_size}</p>
                              <button onClick={() => setSelectedDesign(null)} className="text-xs text-red-500 font-bold flex items-center gap-1.5 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors bg-red-50/50">
                                <X size={14}/> {productDict.remove}
                              </button>
                           </div>
                           <div className="grid grid-cols-3 gap-3">
                             {["Small", "Medium", "Large"].map(size => {
                               const priceForSize = selectedDesign[`price${size}` as keyof Design] || 0;
                               return (
                                 <button key={size} onClick={() => setPrintSize(size as any)} className={`flex flex-col items-center justify-center py-3 rounded-2xl border-2 transition-all ${printSize === size ? 'bg-green-50 border-[#14532d] text-[#14532d] dark:bg-green-900/20 dark:text-green-400 dark:border-green-500' : 'border-gray-100 dark:border-white/10 text-gray-500 hover:border-gray-300 dark:hover:border-white/20'}`}>
                                   <span className="text-xs font-bold mb-1 uppercase tracking-wider">{size === "Small" ? "S" : size === "Medium" ? "M" : "L"}</span>
                                   {/* ✅ عرض السعر للحجم */}
                                   <span className="text-[10px] font-black bg-white dark:bg-black px-2 py-0.5 rounded-md border border-gray-200 dark:border-white/10 shadow-sm">+{priceForSize} DA</span>
                                 </button>
                               );
                             })}
                           </div>
                        </div>
                      )}
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
            )}

            {/* Mobile Sticky Bar & Desktop Action */}
            <div className="fixed bottom-0 left-0 w-full bg-white/90 dark:bg-[#121212]/90 backdrop-blur-xl border-t border-gray-200 dark:border-white/10 p-4 lg:static lg:bg-transparent lg:border-0 lg:p-0 z-50">
               <div className="max-w-7xl mx-auto flex gap-4 items-center">
                  <div className="flex items-center bg-gray-100 dark:bg-white/5 rounded-2xl h-16 px-4 shrink-0 shadow-inner border border-gray-200 dark:border-white/5">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-full font-bold text-xl hover:text-[#14532d] active:scale-90 transition-transform flex items-center justify-center"><Minus size={18}/></button>
                    <span className="w-4 text-center font-black text-lg">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-full font-bold text-xl hover:text-[#14532d] active:scale-90 transition-transform flex items-center justify-center"><Plus size={18}/></button>
                  </div>
                  <button 
                    onClick={handleAddToCart}
                    disabled={!product.available}
                    className="flex-1 h-16 bg-[#14532d] text-white font-bold rounded-2xl shadow-xl shadow-green-900/30 active:scale-95 transition-all flex items-center justify-between px-6 disabled:opacity-50 disabled:cursor-not-allowed group hover:bg-green-800 border border-transparent hover:border-green-400/30"
                  >
                    <span className="flex items-center gap-3">
                       <div className="bg-white/20 p-2 rounded-xl group-hover:rotate-12 transition-transform"><ShoppingCart size={15}/></div>
                       <span className="text-sm uppercase tracking-wider font-bold hidden sm:inline">{productDict.add_to_cart}</span>
                       <span className="text-sm  tracking-wider font-bold sm:hidden">Ajouter</span>
                    </span>
                    <span className="bg-white text-[#14532d] px-1 py-1 rounded-lg text-sm font-black shadow-sm">
                      {/* ✅ السعر هنا يتحدث تلقائياً */}
                      {formatPrice(calculateTotal())}
                    </span>
                  </button>
               </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4 mt-8 mb-8">
                <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-white/5 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-white/5 flex items-center justify-center text-[#14532d] dark:text-green-400">
                       <ShieldCheck size={20} />
                    </div>
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400 leading-tight">
                      {productDict.secure_payment}
                    </span>
                </div>
                <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-white/5 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-white/5 flex items-center justify-center text-[#14532d] dark:text-green-400">
                       <Package size={20} />
                    </div>
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400 leading-tight">
                      {productDict.fast_delivery}
                    </span>
                </div>
            </div>

          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-28 border-t border-dashed border-gray-200 dark:border-white/10 pt-16 mb-24">
           <div className="flex items-center justify-between mb-10">
             <h2 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
               <Star className="fill-yellow-400 text-yellow-400" size={36}/> {productDict.customer_reviews} 
               <span className="text-sm bg-gray-100 dark:bg-white/10 px-4 py-1.5 rounded-full text-gray-600 dark:text-gray-300 font-bold">{reviews.length}</span>
             </h2>
           </div>
           
           {session ? (
             <form onSubmit={handleSubmitReview} className="mb-14 bg-white dark:bg-[#121212] p-8 rounded-[2.5rem] border border-gray-100 dark:border-white/5 shadow-lg">
                <h3 className="font-bold mb-6 text-xl text-gray-800 dark:text-white">{productDict.share_review}</h3>
                <div className="flex gap-3 mb-6">
                  {[1,2,3,4,5].map(s => (
                    <button type="button" key={s} onClick={() => setNewRating(s)} className="focus:outline-none hover:scale-110 transition-transform">
                      <Star size={36} className={`${s <= newRating ? "fill-yellow-400 text-yellow-400" : "text-gray-200 dark:text-gray-700"}`}/>
                    </button>
                  ))}
                </div>
                <textarea 
                  value={newComment} 
                  onChange={e => setNewComment(e.target.value)} 
                  placeholder={productDict.review_placeholder}
                  className="w-full p-5 rounded-3xl bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 min-h-[140px] mb-6 outline-none focus:ring-2 focus:ring-green-500/20 font-medium resize-none text-lg placeholder:text-gray-400"
                />
                <button disabled={submittingReview} className="px-10 py-4 bg-[#14532d] text-white rounded-2xl font-bold text-sm hover:bg-green-800 transition-colors shadow-xl shadow-green-900/20 flex items-center gap-3">
                  {submittingReview ? <Loader2 className="animate-spin"/> : <Send size={20}/>} {productDict.publish_review}
                </button>
             </form>
           ) : (
             <div className="bg-blue-50 dark:bg-blue-900/10 p-10 rounded-[2.5rem] text-center border border-blue-100 dark:border-blue-900/20 mb-14">
               <User size={48} className="mx-auto mb-4 text-blue-500 opacity-50"/>
               <p className="text-blue-800 dark:text-blue-300 font-bold mb-4 text-lg">{productDict.login_to_share}</p>
               <Link href={`/${lang}/login`} className="inline-block px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-colors shadow-xl shadow-blue-500/20">
                 {productDict.login_now}
               </Link>
             </div>
           )}

           {reviews.length === 0 ? (
             <div className="text-center py-24 bg-gray-50/50 dark:bg-[#121212]/50 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-white/5">
                <div className="w-20 h-20 bg-white dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                   <Star className="text-gray-300" size={40} />
                </div>
                <p className="text-gray-500 font-medium text-lg">{productDict.no_reviews}</p>
             </div>
           ) : (
             <div className="grid md:grid-cols-2 gap-6">
               {reviews.map(r => (
                 <div key={r.id} className="p-8 rounded-[2.5rem] bg-white dark:bg-[#121212] border border-gray-100 dark:border-white/5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all">
                    <div className="flex justify-between items-start mb-6">
                       <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden border-4 border-gray-50 dark:border-white/5 shadow-sm">
                             {r.user.image ? <Image src={r.user.image} alt="u" width={56} height={56} className="object-cover"/> : <User size={28} className="text-gray-400"/>}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white text-lg">{r.user.name}</p>
                            <div className="flex text-yellow-400 text-xs mt-1">{Array(r.rating).fill(0).map((_,i)=><Star key={i} size={14} fill="currentColor"/>)}</div>
                          </div>
                       </div>
                       <span className="text-[10px] font-bold text-gray-400 bg-gray-50 dark:bg-white/5 px-3 py-1.5 rounded-xl uppercase tracking-wider">
                         {new Date(r.createdAt).toLocaleDateString()}
                       </span>
                    </div>
                    <p className="text-base text-gray-600 dark:text-gray-300 leading-relaxed font-medium pl-2 border-l-2 border-gray-100 dark:border-white/10">{r.comment}</p>
                 </div>
               ))}
             </div>
           )}
        </div>

      </div>
    </div>
  );
}
