"use client";

import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, MessageCircle } from "lucide-react";

// تعريف نوع البيانات القادمة من القاموس + اللغة
interface FooterProps {
  lang: string; // 🔥 أضفنا اللغة
  dict: {
    brand_subtitle: string;
    brand_desc: string;
    quick_links: string;
    home: string;
    products: string;
    designs: string;
    about: string;
    contact: string;
    rights: string;
    privacy: string;
    terms: string;
  };
}

// 🔥 استقبلنا lang
export default function Footer({ dict, lang }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#f8f7f2] dark:bg-black border-t border-green-200 dark:border-white/10 pt-16 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          
          {/* Brand Info */}
          <div>
            <div className="flex flex-col gap-1 mb-6">
               <h2 className="text-2xl font-black text-[#14532d] dark:text-white uppercase tracking-tight">A&I Bio Packaging</h2>
               <p className="text-xs font-bold text-green-600 dark:text-green-500 tracking-widest uppercase">{dict.brand_subtitle}</p>
            </div>
            <p className="text-green-800/80 dark:text-gray-400 text-sm leading-7 mb-8 max-w-sm">
              {dict.brand_desc}
            </p>
            <div className="flex gap-4">
              <a href="https://facebook.com/a.and.i.biopackaging" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-green-100 dark:bg-white/10 flex items-center justify-center text-[#14532d] dark:text-white hover:bg-[#14532d] hover:text-white transition-all">
                <Facebook size={20} />
              </a>
              <a href="https://instagram.com/a.and.i.biopackaging" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-green-100 dark:bg-white/10 flex items-center justify-center text-[#14532d] dark:text-white hover:bg-[#14532d] hover:text-white transition-all">
                <Instagram size={20} />
              </a>
              <a href="https://wa.me/213673422607" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-green-100 dark:bg-white/10 flex items-center justify-center text-[#14532d] dark:text-white hover:bg-[#14532d] hover:text-white transition-all">
                <MessageCircle size={20} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{dict.quick_links}</h3>
            <ul className="space-y-4">
              {[
                // 🔥 تعديل الروابط لتشمل اللغة
                { label: dict.home, href: `/${lang}` },
                { label: dict.products, href: `/${lang}/products` },
                { label: dict.designs, href: `/${lang}/designs` },
                { label: dict.about, href: `/${lang}/about` },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-600 dark:text-gray-400 hover:text-[#14532d] dark:hover:text-white transition-colors text-sm font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{dict.contact}</h3>
            <ul className="space-y-5">
              <li className="flex items-start gap-3 text-gray-600 dark:text-gray-400 text-sm">
                <MapPin size={20} className="shrink-0 text-[#14532d] dark:text-green-500" />
                <span>Sidi Bel Abbès,<br /> Algérie</span>
              </li>
              <li className="flex items-center gap-3 text-gray-600 dark:text-gray-400 text-sm">
                <Phone size={20} className="text-[#14532d] dark:text-green-500" />
                <a href="tel:+213673422607" className="hover:underline">+213 673 42 26 07</a>
              </li>
              <li className="flex items-center gap-3 text-gray-600 dark:text-gray-400 text-sm">
                <Mail size={20} className="text-[#14532d] dark:text-green-500" />
                <a href="mailto:aandibiopackaging@gmail.com" className="hover:underline">aandibiopackaging@gmail.com</a>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-gray-200 dark:border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 dark:text-gray-500 text-sm font-medium text-center md:text-left">
            © {currentYear} A&I Bio Packaging. {dict.rights}
          </p>
          <div className="flex gap-8 text-sm text-gray-500 font-medium">
             <Link href="#" className="hover:text-[#14532d] dark:hover:text-white transition-colors">{dict.privacy}</Link>
             <Link href="#" className="hover:text-[#14532d] dark:hover:text-white transition-colors">{dict.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}