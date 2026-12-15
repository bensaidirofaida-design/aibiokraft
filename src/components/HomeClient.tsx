"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Leaf, Palette, Truck, Package, CheckCircle2, Star, Eye } from "lucide-react";

// --- Animations ---
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.15 } }
};

const float: Variants = {
  animate: {
    y: [0, -20, 0],
    rotate: [0, 1.5, -1.5, 0],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};

// --- Marquee Variants (Fixed for Infinite Loop) ---
// نستخدم قيم سالبة (-50%) لأننا سنكرر المحتوى مرتين،
// فعندما يصل للنصف يعود للبداية دون أن يلاحظ المستخدم.
const infiniteLoop: Variants = {
  animate: {
    x: ["0%", "-50%"], 
    transition: {
      x: {
        repeat: Infinity,
        repeatType: "loop",
        duration: 30, // كلما زاد الرقم أصبحت الحركة أبطأ وأنعم
        ease: "linear",
      },
    },
  },
};

interface HomeClientProps {
  dict: any;
  lang: string;
}

export default function HomeClient({ dict, lang }: HomeClientProps) {
  const isArabic = lang === "ar";

  // مصفوفة الصور
  const galleryImages = [
    "/images/gallery/1.jpeg",
    "/images/gallery/2.jpeg",
    "/images/gallery/3.jpeg",
    "/images/gallery/4.jpeg",
    "/images/gallery/5.jpeg",
  ];

  return (
    <div className="relative min-h-screen bg-[#f9f8f4] dark:bg-[#050505] overflow-x-hidden transition-colors duration-300 font-sans">
      
      {/* --- Abstract Background --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-green-500/10 dark:bg-green-600/5 rounded-full blur-[120px]" />
         <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-400/10 dark:bg-orange-600/5 rounded-full blur-[120px]" />
      </div>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-28 pb-20 px-6 md:px-12 lg:px-20 max-w-[1500px] mx-auto min-h-[90vh] flex flex-col md:flex-row items-center gap-12 z-10">
        
        {/* Left Side: Text */}
        <motion.div 
          initial="hidden" 
          animate="visible" 
          variants={stagger} 
          className={`flex-1 text-center ${isArabic ? 'md:text-right' : 'md:text-left'} z-10`}
        >
          {/* Badge */}
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white dark:bg-white/10 shadow-sm border border-green-100 dark:border-white/5 text-green-700 dark:text-green-300 font-bold text-sm mb-8 hover:scale-105 transition-transform cursor-default">
            <Star size={16} className="fill-green-500 text-green-500" /> 
            <span>{dict.badge}</span>
          </motion.div>

          {/* Title */}
          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-black text-[#1a1a1a] dark:text-white leading-[1.05] mb-8 tracking-tight">
            {dict.title_1} <br />
            <span className="relative inline-block text-[#14532d] dark:text-green-500">
              {dict.title_2}
              <svg className="absolute w-[110%] h-4 -bottom-2 -left-[5%] text-orange-400 dark:text-orange-500 opacity-80" viewBox="0 0 100 10" preserveAspectRatio="none">
                 <path d="M0 5 Q 50 12 100 5" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p variants={fadeUp} className={`text-lg md:text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-xl leading-relaxed ${isArabic ? 'md:mr-0' : 'md:ml-0 md:mx-0'} mx-auto`}>
            {dict.desc}
          </motion.p>

          {/* Buttons */}
          <motion.div variants={fadeUp} className={`flex flex-col sm:flex-row gap-4 justify-center ${isArabic ? 'md:justify-start' : 'md:justify-start'}`}>
            <Link 
              href={`/${lang}/products`} 
              className="group px-8 py-4 bg-[#14532d] hover:bg-[#0f3d20] text-white rounded-2xl font-bold text-lg shadow-xl shadow-green-900/20 hover:-translate-y-1 transition-all flex items-center justify-center gap-3"
            >
              {dict.cta_order} 
              <span className={`transition-transform group-hover:translate-x-1 ${isArabic ? 'rotate-180 group-hover:-translate-x-1' : ''}`}>
                 <ArrowRight size={20} />
              </span>
            </Link>
            
            <Link 
              href="#gallery" 
              className="px-8 py-4 bg-white dark:bg-white/5 text-gray-800 dark:text-white border border-gray-200 dark:border-white/10 rounded-2xl font-bold text-lg hover:bg-gray-50 dark:hover:bg-white/10 transition-all hover:shadow-lg"
            >
              {dict.cta_portfolio}
            </Link>
          </motion.div>
          
          {/* Trust Indicators */}
          <motion.div variants={fadeUp} className={`mt-12 flex items-center justify-center ${isArabic ? 'md:justify-start' : 'md:justify-start'} gap-4`}>
            <div className="flex -space-x-4">
               {[1,2,3,4].map(i => (
                 <div key={i} className="w-12 h-12 rounded-full border-2 border-white dark:border-[#050505] bg-gray-200 dark:bg-gray-700 overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-400 opacity-50" />
                 </div>
               ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 text-yellow-500">
                 {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="currentColor" />)}
              </div>
              <p className="text-sm font-bold text-gray-600 dark:text-gray-400">{dict.clients_count}</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side: Floating Logo */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="flex-1 relative mt-16 md:mt-0 w-full flex justify-center items-center z-10"
        >
            <div className="absolute w-[90%] aspect-square rounded-full border border-green-200 dark:border-white/5 animate-[spin_20s_linear_infinite]" />
            <div className="absolute w-[70%] aspect-square rounded-full border border-dashed border-green-400/30 dark:border-white/10 animate-[spin_25s_linear_infinite_reverse]" />
            <div className="absolute w-[50%] aspect-square rounded-full bg-green-500/5 blur-3xl animate-pulse" />
            
            <motion.div 
              variants={float} 
              animate="animate"
              className="relative w-80 md:w-[500px] aspect-square drop-shadow-2xl z-20"
            >
               <Image 
                 src="/logo.png" 
                 alt="KraftDZ Logo" 
                 fill 
                 className="object-contain" 
                 priority 
               /> 
            </motion.div>

            {/* Floating Cards */}
            <motion.div 
              animate={{ y: [0, 15, 0] }} 
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className={`absolute top-[10%] ${isArabic ? 'left-[5%]' : 'right-[5%]'} bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md p-4 rounded-2xl shadow-xl flex items-center gap-3 border border-white/20 z-30`}
            >
               <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                 <Package size={20} />
               </div>
               <div>
                 <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Status</p>
                 <p className="text-sm font-black text-gray-800 dark:text-white">{dict.stock_badge}</p>
               </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, -15, 0] }} 
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className={`absolute bottom-[10%] ${isArabic ? 'right-[5%]' : 'left-[5%]'} bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md p-4 rounded-2xl shadow-xl flex items-center gap-3 border border-white/20 z-30`}
            >
               <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                 <Leaf size={20} />
               </div>
               <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Eco-Friendly</p>
                  <p className="text-sm font-black text-gray-800 dark:text-white">{dict.bio_badge}</p>
               </div>
            </motion.div>
        </motion.div>
      </section>

      {/* --- GREEN MARQUEE (Text Loop) --- */}
      {/* 
         🔥 هام جداً:
         أضفنا dir="ltr" لهذا القسم خصيصاً.
         هذا يجبر الحركة على أن تكون من اليسار لليمين حتى لو كانت اللغة عربية.
         هذا يحل مشكلة التوقف والتقطيع.
      */}
      <section 
        className="py-6 bg-[#14532d] text-white overflow-hidden transform -skew-y-1 relative z-20 border-y-4 border-[#0f3d20]" 
        dir="ltr"
      >
         <div className="flex w-max">
           <motion.div 
             variants={infiniteLoop} 
             animate="animate" 
             className="flex gap-16 px-10 items-center"
           >
              {/* تكرار المحتوى 4 مرات لضمان عدم وجود فراغات */}
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex gap-16 items-center whitespace-nowrap">
                   <span className="text-2xl md:text-4xl font-black opacity-90">A&I BIO PACKAGING</span>
                   <Star size={24} className="text-yellow-400 fill-yellow-400" />
                   <span className="text-2xl md:text-4xl font-black text-transparent stroke-text opacity-70">PREMIUM QUALITY</span>
                   <Star size={24} className="text-yellow-400 fill-yellow-400" />
                   <span className="text-2xl md:text-4xl font-black opacity-90">{dict.feature_2_title}</span>
                   <Star size={24} className="text-yellow-400 fill-yellow-400" />
                </div>
              ))}
           </motion.div>
         </div>
      </section>

      {/* --- SCROLLING IMAGE GALLERY (Landscape + Infinite) --- */}
      {/* 
         🔥 هام جداً:
         dir="ltr" هنا أيضاً يضمن أن الصور تتحرك بنعومة في العربية ولا تتوقف.
      */}
      <section id="gallery" className="py-24 bg-white dark:bg-[#050505] overflow-hidden relative" dir="ltr">
         <div className="text-center mb-12 relative z-10 px-4">
            <span className="text-green-600 font-bold tracking-widest text-sm uppercase mb-2 block">
              {dict.cta_portfolio}
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a1a] dark:text-white uppercase tracking-tight">
              {dict.gallery_title || "Nos Réalisations"}
            </h2>
         </div>

         {/* Gradient Masks */}
         <div className="absolute top-0 left-0 w-20 md:w-40 h-full bg-gradient-to-r from-white dark:from-[#050505] to-transparent z-20 pointer-events-none" />
         <div className="absolute top-0 right-0 w-20 md:w-40 h-full bg-gradient-to-l from-white dark:from-[#050505] to-transparent z-20 pointer-events-none" />

         {/* The Moving Slider */}
         <div className="flex w-full py-4">
           <motion.div
             variants={infiniteLoop}
             animate="animate"
             className="flex gap-6 md:gap-8 items-center w-max px-4"
           >
             {/* تكرار الصور مرتين لخلق الحلقة اللانهائية */}
             {[...galleryImages, ...galleryImages].map((img, index) => (
               <div 
                 key={index} 
                 // 🔥 تم التعديل: الصور بالعرض مثل يوتيوب (Aspect Video 16:9)
                 className="relative w-[320px] md:w-[500px] aspect-video rounded-3xl overflow-hidden shadow-lg border border-gray-100 dark:border-white/10 group cursor-pointer"
               >
                 <Image 
                   src={img} 
                   alt={`Gallery Item ${index}`} 
                   fill 
                   className="object-cover transition-transform duration-700 group-hover:scale-110"
                   sizes="(max-width: 768px) 320px, 500px"
                 />
                 
                 {/* Overlay Effect */}
                 <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="bg-white/20 backdrop-blur-md p-4 rounded-full border border-white/30 text-white">
                      <Eye size={28} />
                    </div>
                 </div>
               </div>
             ))}
           </motion.div>
         </div>
      </section>

      {/* --- FEATURES GRID --- */}
      <section className="py-32 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
             <span className="text-green-600 font-bold tracking-widest text-sm uppercase mb-3 block">{dict.why_us_subtitle || "Pourquoi nous choisir ?"}</span>
             <h2 className="text-4xl md:text-6xl font-black text-[#1a1a1a] dark:text-white mb-6">{dict.why_us}</h2>
             <p className="text-gray-500 text-lg max-w-2xl mx-auto">{dict.why_desc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <motion.div whileHover={{ y: -10 }} className="bg-white dark:bg-[#121212] p-10 rounded-[2.5rem] shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-white/5 group">
               <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/10 rounded-2xl flex items-center justify-center text-orange-500 mb-8 group-hover:scale-110 transition-transform">
                 <Palette size={32} />
               </div>
               <h3 className="text-2xl font-black mb-4 dark:text-white">{dict.feature_1_title}</h3>
               <p className="text-gray-500 leading-relaxed">{dict.feature_1_desc}</p>
            </motion.div>

            {/* Card 2 (Featured) */}
            <motion.div whileHover={{ y: -10 }} className="bg-[#14532d] p-10 rounded-[2.5rem] text-white shadow-2xl shadow-green-900/30 relative overflow-hidden group">
               {/* Background Pattern */}
               <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-white/10 transition-colors"/>
               <div className="absolute bottom-0 left-0 w-40 h-40 bg-black/10 rounded-full blur-2xl -ml-10 -mb-10"/>
               
               <div className="relative z-10">
                 <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-white mb-8 backdrop-blur-sm group-hover:scale-110 transition-transform">
                   <Package size={32} />
                 </div>
                 <h3 className="text-2xl font-black mb-4">{dict.feature_2_title}</h3>
                 <p className="text-green-100/80 leading-relaxed mb-8">{dict.feature_2_desc}</p>
                 
                 <div className="bg-black/20 rounded-2xl p-4 backdrop-blur-md">
                   <ul className="space-y-3">
                     {[dict.feat_list_1, dict.feat_list_2, dict.feat_list_3].map((item: string, i) => (
                       <li key={i} className="flex items-center gap-3 text-sm font-bold text-white">
                         <div className="bg-green-500 rounded-full p-0.5"><CheckCircle2 size={12}/></div> {item}
                       </li>
                     ))}
                   </ul>
                 </div>
               </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div whileHover={{ y: -10 }} className="bg-white dark:bg-[#121212] p-10 rounded-[2.5rem] shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-white/5 group">
               <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/10 rounded-2xl flex items-center justify-center text-blue-500 mb-8 group-hover:scale-110 transition-transform">
                 <Truck size={32} />
               </div>
               <h3 className="text-2xl font-black mb-4 dark:text-white">{dict.feature_3_title}</h3>
               <p className="text-gray-500 leading-relaxed">{dict.feature_3_desc}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- CSS Custom for Stroke Text --- */}
      <style jsx global>{`
        .stroke-text {
          -webkit-text-stroke: 1px rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  );
}