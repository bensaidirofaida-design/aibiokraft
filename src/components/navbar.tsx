"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ShoppingCart,
  Shirt,
  Package,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard
} from "lucide-react";
import { useTheme } from "next-themes";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/CartContext";
import LanguageSwitcher from "./LanguageSwitcher";

interface NavbarProps {
  lang: string;
  dict: {
    products: string;
    designs: string;
    login: string;
    register: string;
    logout: string;
    account: string;
    admin: string;
    profile: string;
    orders: string;
    cart: string;
    theme_light: string;
    theme_dark: string;
  };
}

export default function Navbar({ dict, lang }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const { cartCount } = useCart();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const links = [
    { name: dict.products, href: `/${lang}/products`, icon: <Package size={18} /> },
    { name: dict.designs, href: `/${lang}/designs`, icon: <Shirt size={18} /> },
  ];

  const isArabic = lang === "ar";

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/90 dark:bg-black/90 backdrop-blur-md shadow-sm py-2 border-b border-gray-200/50 dark:border-white/10"
            : "bg-transparent py-4"
        }`}
        dir="ltr"
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between relative">
          
          {/* Logo */}
          <div className="flex-shrink-0 z-20">
            <Link href={`/${lang}`} className="group flex items-center gap-3">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="relative w-12 h-12"
              >
                <Image 
                    src="/logo.png"
                    alt="Logo" 
                    fill 
                    className="object-contain drop-shadow-md"
                />
              </motion.div>
              
              <div className="flex flex-col leading-none">
                  <span className="font-black text-lg tracking-tight text-[#14532d] dark:text-white uppercase">
                    A&I Bio
                  </span>
                  <span className="font-bold text-sm text-green-600 dark:text-green-500 tracking-wider">
                    Packaging
                  </span>
              </div>
            </Link>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 gap-8 items-center">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-bold transition-colors relative group ${
                  pathname === link.href
                    ? "text-green-600 dark:text-green-400" 
                    : "text-[#14532d] dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400"
                }`}
              >
                {link.name}
                <span className={`absolute -bottom-1 left-0 h-0.5 bg-green-500 transition-all ${pathname === link.href ? "w-full" : "w-0 group-hover:w-full"}`} />
              </Link>
            ))}
          </div>

          {/* Right Section (Desktop) */}
          <div className="hidden md:flex items-center gap-4 z-20">
            
            <LanguageSwitcher />

            <Link href={`/${lang}/cart`} className="relative p-2 text-[#14532d] dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-black transform translate-x-1 -translate-y-1">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full text-[#14532d] dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="h-6 w-px bg-gray-300 dark:bg-white/20 mx-1"></div>

            {!session ? (
              <div className="flex items-center gap-3">
                <Link href={`/${lang}/login`} className="text-[#14532d] dark:text-white font-bold hover:underline text-sm">
                  {dict.login}
                </Link>
                <Link
                  href={`/${lang}/register`}
                  className="bg-[#14532d] text-white px-5 py-2.5 rounded-full font-bold text-sm shadow-lg hover:bg-green-800 transition-all transform hover:-translate-y-0.5"
                >
                  {dict.register}
                </Link>
              </div>
            ) : (
              <div className="relative">
                <button
                  className="flex items-center gap-3 pl-2 pr-1 py-1 bg-white dark:bg-white/10 rounded-full border border-green-200 dark:border-white/10 hover:border-green-500 transition-all shadow-sm"
                  onClick={() => setProfileOpen(!profileOpen)}
                >
                  <span className="text-sm font-bold text-[#14532d] dark:text-white pl-2">
                    {session.user?.name?.split(" ")[0]}
                  </span>
                  <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                    <Image
                      src={session.user?.image || "/default-avatar.png"} 
                      fill
                      alt="User"
                      className="object-cover"
                    />
                  </div>
                  <ChevronDown size={14} className="text-gray-500 dark:text-gray-400 mr-1" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className={`absolute right-0 mt-3 w-60 bg-white dark:bg-[#1a1a1a] shadow-xl rounded-2xl p-2 border border-gray-100 dark:border-white/10 z-50 ${isArabic ? 'text-right' : 'text-left'}`}
                      dir={isArabic ? 'rtl' : 'ltr'}
                    >
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-white/10 mb-2">
                         <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">{dict.account}</p>
                         <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{session.user?.email}</p>
                      </div>
                      
                      {/* @ts-ignore */}
                      {session.user?.role === "ADMIN" && (
                        <Link href={`/${lang}/admin`} className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                          <LayoutDashboard size={18} className="text-blue-600" /> {dict.admin}
                        </Link>
                      )}

                      <Link href={`/${lang}/profile`} className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <User size={18} className="text-green-600" /> {dict.profile}
                      </Link>
                      
                      <Link href={`/${lang}/profile`} className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                        <Package size={18} className="text-orange-500" /> {dict.orders}
                      </Link>

                      <div className="border-t border-gray-100 dark:border-white/10 my-2"></div>

                      <button
                        onClick={() => signOut({ callbackUrl: `/${lang}` })}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <LogOut size={18} /> {dict.logout}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile Toggle Button */}
          <div className="flex items-center gap-4 md:hidden z-20">
             <Link href={`/${lang}/cart`} className="relative text-[#14532d] dark:text-white">
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white dark:border-black">
                  {cartCount}
                </span>
              )}
            </Link>
            
            <button onClick={() => setOpen(true)} className="text-[#14532d] dark:text-white">
              <Menu size={28} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-[85%] max-w-sm h-full bg-[#f9f8f4] dark:bg-[#09090b] shadow-2xl z-50 p-6 flex flex-col border-l border-gray-200 dark:border-white/10 overflow-y-auto"
              dir={isArabic ? 'rtl' : 'ltr'}
            >
               <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-black text-[#14532d] dark:text-white">Menu</span>
                <button onClick={() => setOpen(false)} className="p-2 bg-gray-200 dark:bg-white/10 rounded-full text-gray-800 dark:text-white">
                  <X size={24} />
                </button>
              </div>

              {/* Main Links */}
              <div className="flex flex-col gap-2 mb-6">
                {links.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-4 px-4 py-3.5 text-lg font-bold text-[#14532d] dark:text-white bg-white dark:bg-white/5 rounded-2xl hover:bg-green-100 dark:hover:bg-white/10 transition-colors"
                  >
                    {link.icon} {link.name}
                  </Link>
                ))}
                <Link
                    href={`/${lang}/cart`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-4 px-4 py-3.5 text-lg font-bold text-[#14532d] dark:text-white bg-white dark:bg-white/5 rounded-2xl hover:bg-green-100 dark:hover:bg-white/10 transition-colors"
                  >
                    <ShoppingCart size={18} /> {dict.cart} ({cartCount})
                  </Link>
              </div>

              {/* Settings (Theme & Lang) */}
              <div className="flex gap-3 mb-6">
                  <button
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="flex-1 flex items-center justify-center gap-2 p-4 rounded-2xl bg-gray-200 dark:bg-white/10 text-gray-800 dark:text-white font-bold"
                  >
                     {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
                     <span className="text-sm">{theme === "dark" ? dict.theme_light : dict.theme_dark}</span>
                  </button>

                  <div className="flex-1 flex items-center justify-center bg-gray-200 dark:bg-white/10 rounded-2xl">
                     <LanguageSwitcher />
                  </div>
               </div>

               {/* Auth Section */}
               <div className="mt-auto border-t border-gray-200 dark:border-white/10 pt-6">
                 {!session ? (
                    <div className="flex flex-col gap-3">
                        <Link href={`/${lang}/login`} onClick={() => setOpen(false)} className="w-full py-3.5 rounded-xl bg-white border-2 border-[#14532d] text-[#14532d] font-bold text-center">
                            {dict.login}
                        </Link>
                        <Link href={`/${lang}/register`} onClick={() => setOpen(false)} className="w-full py-3.5 rounded-xl bg-[#14532d] text-white font-bold text-center shadow-lg">
                            {dict.register}
                        </Link>
                    </div>
                 ) : (
                    <div className="space-y-4">
                      {/* User Info */}
                      <div className="flex items-center gap-3 p-3 bg-white dark:bg-white/5 rounded-xl">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden">
                          <Image src={session.user?.image || "/default-avatar.png"} fill alt="avatar" className="object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white text-sm">{session.user?.name}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[150px]">{session.user?.email}</p>
                        </div>
                      </div>

                      {/* 🔥 NEW: User Navigation Links for Mobile */}
                      <div className="grid grid-cols-2 gap-3">
                        {/* @ts-ignore */}
                        {session.user?.role === "ADMIN" && (
                          <Link href={`/${lang}/admin`} onClick={() => setOpen(false)} className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold text-xs col-span-2">
                            <LayoutDashboard size={18} /> {dict.admin}
                          </Link>
                        )}
                        <Link href={`/${lang}/profile`} onClick={() => setOpen(false)} className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 font-bold text-xs">
                          <User size={18} /> {dict.profile}
                        </Link>
                        <Link href={`/${lang}/profile`} onClick={() => setOpen(false)} className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 font-bold text-xs">
                          <Package size={18} /> {dict.orders}
                        </Link>
                      </div>

                      <button 
                          onClick={() => { signOut({ callbackUrl: `/${lang}` }); setOpen(false); }} 
                          className="w-full py-3.5 rounded-xl bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold flex items-center justify-center gap-2"
                      >
                          <LogOut size={20} /> {dict.logout}
                      </button>
                    </div>
                 )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}