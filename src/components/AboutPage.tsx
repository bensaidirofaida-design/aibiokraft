"use client";

import { type ElementType } from "react";
import { motion, Variants } from "framer-motion";
import {
  Leaf, Package, Recycle, HeartHandshake,
  Mail, Phone, MapPin, Facebook, Instagram,
  MessageCircle, ArrowRight, Globe
} from "lucide-react";
import Link from "next/link";

// --- Props Interface ---
interface AboutPageProps {
  dict: any;
  lang: string;
}

// --- Animations ---
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.2 } }
};

export default function AboutPage({ dict, lang }: AboutPageProps) {
  const isArabic = lang === "ar";
  const aboutDict = dict?.AboutPage || {};
  
  return (
    <div className={`min-h-screen bg-[#f8f7f2] dark:bg-[#0a0a0a] overflow-x-hidden transition-colors duration-300 ${isArabic ? 'rtl' : 'ltr'}`}>
      
      {/* --- Background Blobs --- */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-200/20 dark:bg-green-900/10 rounded-full blur-[120px] translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-orange-100/30 dark:bg-orange-900/10 rounded-full blur-[100px] -translate-x-1/3 translate-y-1/3" />
      </div>

      {/* --- HERO SECTION --- */}
      <section className="pt-36 pb-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.span variants={fadeInUp} className="inline-block py-1 px-3 rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-sm font-bold mb-6 border border-green-200 dark:border-green-800/50">
              {aboutDict.hero_badge || "Notre Histoire & Mission"}
            </motion.span>
            <motion.h1 variants={fadeInUp} className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-6 leading-tight">
              {aboutDict.hero_title_1 || "À propos de"} <br />
              <span className="text-[#14532d] dark:text-green-500">A&I Bio Packaging</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-lg md:text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
              {aboutDict.hero_description || "Des solutions d'emballage écologiques, durables et responsables pour un avenir plus vert."}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* --- MISSION & VISION --- */}
      <section className="py-16 px-6">
        <div className={`max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center ${isArabic ? 'md:grid-flow-dense' : ''}`}>
          {/* Text Content */}
          <motion.div 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            variants={stagger}
            className="space-y-8"
          >
            <motion.div variants={fadeInUp}>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {aboutDict.mission_title || "Notre Mission"}
              </h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {aboutDict.mission_content || "Notre mission est de proposer des emballages biodégradables, recyclables et respectueux de la planète, sans compromis sur la qualité, l'esthétique ou la performance. Nous accompagnons les professionnels de la restauration, du commerce, de l'e-commerce et des marques soucieuses de réduire leur impact environnemental."}
              </p>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {aboutDict.vision_title || "Notre Vision"}
              </h2>
              <div className="p-6 bg-white dark:bg-[#121212] rounded-3xl border border-green-100 dark:border-white/5 shadow-sm">
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed italic">
                  "{aboutDict.vision_quote || "Chez A&I Bio Packaging, nous croyons qu'un emballage ne doit pas être un simple contenant, mais un engagement écologique."}"
                </p>
                <p className="mt-4 text-sm font-bold text-[#14532d] dark:text-green-500">
                  {aboutDict.vision_author || "— L'équipe A&I"}
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Visual/Image Placeholder */}
          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8 }}
             className="relative h-[500px] w-full bg-gradient-to-br from-green-800 to-[#14532d] rounded-[3rem] shadow-2xl flex items-center justify-center overflow-hidden"
          >
             {/* Decorative Circles */}
             <div className="absolute top-[-20%] right-[-20%] w-[400px] h-[400px] border-[40px] border-white/5 rounded-full" />
             <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl" />
             
             <div className="text-center text-white p-8 relative z-10">
                <Leaf size={64} className="mx-auto mb-6 text-green-300" />
                <h3 className="text-2xl font-bold mb-2">
                  {aboutDict.natural_badge || "100% Naturel"}
                </h3>
                <p className="opacity-80">
                  {aboutDict.natural_description || "Matériaux responsables remplacent les plastiques polluants."}
                </p>
             </div>
          </motion.div>
        </div>
      </section>

      {/* --- PRODUCTS GRID --- */}
      <section className="py-20 px-6 bg-white dark:bg-[#121212]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              {aboutDict.products_title || "Nos Produits"}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {aboutDict.products_subtitle || "Une gamme soigneusement sélectionnée"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: aboutDict.product_1_title || "Sacs en Kraft", desc: aboutDict.product_1_desc || "Biodégradables et résistants", icon: Package },
              { title: aboutDict.product_2_title || "Boîtes Carton", desc: aboutDict.product_2_desc || "Recyclé et solide", icon: BoxIcon },
              { title: aboutDict.product_3_title || "Alimentaire", desc: aboutDict.product_3_desc || "Solutions aptes au contact", icon: Leaf },
              { title: aboutDict.product_4_title || "Esthétique", desc: aboutDict.product_4_desc || "Design sobre et moderne", icon: Recycle },
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 bg-[#f9f8f4] dark:bg-[#1a1a1a] rounded-3xl hover:bg-green-50 dark:hover:bg-green-900/10 transition-colors group"
              >
                <div className="w-12 h-12 bg-white dark:bg-white/5 rounded-2xl flex items-center justify-center text-[#14532d] dark:text-green-400 mb-6 group-hover:scale-110 transition-transform">
                  <item.icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- ENGAGEMENT --- */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            {aboutDict.commitment_title || "Notre Engagement"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <CommitmentCard 
              icon={Leaf} 
              text={aboutDict.commitment_1 || "Réduction de l'impact environnemental"} 
            />
            <CommitmentCard 
              icon={Package} 
              text={aboutDict.commitment_2 || "Emballages responsables et durables"} 
            />
            <CommitmentCard 
              icon={HeartHandshake} 
              text={aboutDict.commitment_3 || "Relation de confiance avec nos clients"} 
            />
            <CommitmentCard 
              icon={Recycle} 
              text={aboutDict.commitment_4 || "Promotion de solutions alternatives au plastique"} 
            />
          </div>
        </div>
      </section>

      {/* --- CONTACT SECTION --- */}
      <section className="py-20 px-6 bg-[#14532d] text-white rounded-t-[3rem] mt-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          <div className={isArabic ? 'lg:order-2' : ''}>
            <h2 className="text-3xl md:text-4xl font-black mb-6">
              {aboutDict.contact_title || "Contactez-nous"}
            </h2>
            <p className="text-green-100/80 mb-10 text-lg">
              {aboutDict.contact_subtitle || "Une question ? Besoin d'un devis ? Notre équipe est à votre disposition pour vous accompagner."}
            </p>
            
            <div className="space-y-6">
              <ContactItem 
                icon={Phone} 
                label={aboutDict.contact_phone_label || "Téléphone"} 
                value="+213 673 42 26 07" 
                href="tel:+213673422607" 
              />
              <ContactItem 
                icon={MessageCircle} 
                label={aboutDict.contact_whatsapp_label || "WhatsApp"} 
                value="+213 673 42 26 07" 
                href="https://wa.me/213673422607" 
              />
              <ContactItem 
                icon={Mail} 
                label={aboutDict.contact_email_label || "Email"} 
                value="aandibiopackaging@gmail.com" 
                href="mailto:aandibiopackaging@gmail.com" 
              />
              <ContactItem 
                icon={MapPin} 
                label={aboutDict.contact_address_label || "Adresse"} 
                value={aboutDict.contact_address_value || "Sidi Bel Abbès, Algérie"} 
              />
            </div>
          </div>

          <div className={`bg-white/10 backdrop-blur-md p-10 rounded-[2rem] border border-white/10 ${isArabic ? 'lg:order-1' : ''}`}>
            <h3 className="text-2xl font-bold mb-6">
              {aboutDict.follow_title || "Suivez-nous"}
            </h3>
            <p className="text-green-100/80 mb-8">
              {aboutDict.follow_subtitle || "Retrouvez nos dernières réalisations et nouveautés sur les réseaux sociaux."}
            </p>
            
            <div className="flex gap-4">
              <SocialButton 
                icon={Facebook} 
                label={aboutDict.social_facebook || "Facebook"} 
                href="https://facebook.com/a.and.i.biopackaging" 
              />
              <SocialButton 
                icon={Instagram} 
                label={aboutDict.social_instagram || "Instagram"} 
                href="https://instagram.com/a.and.i.biopackaging" 
              />
            </div>

            <div className="mt-10 pt-10 border-t border-white/10">
               <h4 className="font-bold mb-4 flex items-center gap-2">
                 <Globe size={18}/> {aboutDict.platform_title || "Plateforme en ligne"}
               </h4>
               <p className="text-sm text-green-100/70 mb-4">
                 {aboutDict.platform_description || "Notre site a été pensé pour offrir une expérience simple, rapide et professionnelle. Découvrez nos produits et commandez facilement."}
               </p>
               <Link 
                 href={`/${lang}/products`} 
                 className={`inline-flex items-center gap-2 px-6 py-3 bg-white text-[#14532d] rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors ${isArabic ? 'flex-row-reverse' : ''}`}
               >
                  {aboutDict.platform_button || "Voir la boutique"} 
                  <ArrowRight size={16} className={isArabic ? 'rotate-180' : ''} />
               </Link>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

// --- Sub-components ---

function BoxIcon({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22v-9" />
    </svg>
  );
}

function CommitmentCard({ icon: Icon, text }: { icon: ElementType, text: string }) {
  return (
    <div className="flex items-center gap-4 p-6 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
      <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-[#14532d] dark:text-green-400 shrink-0">
        <Icon size={20} />
      </div>
      <p className="font-bold text-gray-800 dark:text-gray-200">{text}</p>
    </div>
  );
}

function ContactItem({ icon: Icon, label, value, href }: { icon: ElementType, label: string, value: string, href?: string }) {
  const Content = (
    <div className="flex items-center gap-4 group cursor-pointer">
      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
        <Icon size={24} />
      </div>
      <div>
        <p className="text-xs font-bold text-green-300 uppercase tracking-wider mb-0.5">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );

  return href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined}>{Content}</a> : Content;
}

function SocialButton({ icon: Icon, label, href }: { icon: ElementType, label: string, href: string }) {
  return (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className="flex items-center gap-3 px-6 py-4 bg-white/5 hover:bg-white/20 border border-white/10 rounded-xl transition-all w-full"
    >
      <Icon size={24} />
      <span className="font-bold">{label}</span>
    </a>
  );
}