"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import { 
  Users, 
  Package, 
  ShoppingCart, 
  Palette, 
  TrendingUp, 
  DollarSign, 
  Activity,
  ArrowRight,
  Settings, // <--- Added Icon
  Loader2
} from "lucide-react";

// --- Props Interface ---
interface AdminDashboardProps {
  dict: any;
  lang: string;
}

// --- Animation Config ---
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.4 } 
  }
};

export default function AdminDashboard({ dict, lang }: AdminDashboardProps) {
  const isArabic = lang === "ar";
  const adminDict = dict?.AdminDashboard || {};
  
  // State for real stats
  const [statsData, setStatsData] = useState({
    revenue: 0,
    orders: 0,
    customers: 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch Real Stats
  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/stats", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setStatsData(data);
        } else {
          console.error("Stats API failed:", res.status);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  // Format Currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(isArabic ? 'ar-DZ' : 'fr-DZ', {
      style: 'currency',
      currency: 'DZD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Menu Items (Added Settings)
  const menuItems = [
    { 
      title: adminDict.users_title || "Utilisateurs", 
      desc: adminDict.users_desc || "Gérer les clients et les administrateurs", 
      icon: <Users size={24} />, 
      href: `/${lang}/admin/users`,
      color: "bg-blue-500" 
    },
    { 
      title: adminDict.products_title || "Produits", 
      desc: adminDict.products_desc || "Ajouter, modifier ou supprimer des produits", 
      icon: <Package size={24} />, 
      href: `/${lang}/admin/products`,
      color: "bg-green-600"
    },
    { 
      title: adminDict.orders_title || "Commandes", 
      desc: adminDict.orders_desc || "Suivre et gérer les commandes clients", 
      icon: <ShoppingCart size={24} />, 
      href: `/${lang}/admin/orders`,
      color: "bg-orange-500"
    },
    { 
      title: adminDict.designs_title || "Designs", 
      desc: adminDict.designs_desc || "Valider les créations des utilisateurs", 
      icon: <Palette size={24} />, 
      href: `/${lang}/admin/designs`,
      color: "bg-purple-500"
    },
    { 
      title: adminDict.settings_title || "Paramètres", 
      desc: adminDict.settings_desc || "Configuration générale et prix", 
      icon: <Settings size={24} />, 
      href: `/${lang}/admin/settings`, // <--- Link to Settings Page
      color: "bg-gray-600"
    },
  ];

  // Stats Cards Data
  const stats = [
    { 
      label: adminDict.revenue_label || "Revenu Total", 
      value: formatCurrency(statsData.revenue), 
      icon: <DollarSign size={20} />, 
      change: null // You can add logic for percentage change later
    },
    { 
      label: adminDict.orders_label || "Commandes", 
      value: statsData.orders.toString(), 
      icon: <ShoppingCart size={20} />, 
      change: null 
    },
    { 
      label: adminDict.customers_label || "Clients", 
      value: statsData.customers.toString(), 
      icon: <Users size={20} />, 
      change: null 
    },
  ];

  return (
    <main className="pt-28 pb-12 px-6 max-w-7xl mx-auto min-h-screen">
      
      <motion.div 
        initial="hidden" 
        animate="visible" 
        variants={containerVariants}
        className="space-y-10"
      >
        {/* --- Header --- */}
        <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 ${isArabic ? 'text-right' : ''}`}>
          <div>
            <h1 className="text-4xl font-black text-green-900 dark:text-white tracking-tight">
              {adminDict.page_title || "Tableau de Bord"}
            </h1>
            <p className="text-green-700/60 dark:text-gray-400 mt-2">
              {adminDict.welcome_message || "Bienvenue dans l'espace d'administration KraftDZ."}
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-zinc-800 rounded-full text-green-800 dark:text-green-400 text-sm font-medium w-fit">
            <Activity size={16} />
            <span>{adminDict.system_status || "Système opérationnel"}</span>
          </div>
        </div>

        {/* --- Real Stats Overview --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              variants={itemVariants}
              className="p-6 bg-white dark:bg-zinc-900 border border-green-100 dark:border-white/10 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-50 dark:bg-white/5 rounded-xl text-green-700 dark:text-green-400">
                  {stat.icon}
                </div>
                {/* Optional Badge if you implement percentage later */}
                {stat.change && (
                   <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                     {stat.change}
                   </span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-green-900 dark:text-white">
                {loading ? <Loader2 className="animate-spin w-6 h-6"/> : stat.value}
              </h3>
              <p className={`text-sm text-gray-500 dark:text-gray-400 ${isArabic ? 'text-right' : ''}`}>{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* --- Navigation Grid --- */}
        <div>
          <h2 className={`text-xl font-bold text-green-900 dark:text-white mb-6 flex items-center gap-2 ${isArabic ? 'flex-row-reverse' : ''}`}>
            <TrendingUp size={20} /> {adminDict.quick_management || "Gestion Rapide"}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {menuItems.map((item, index) => (
              <Link href={item.href} key={index} className="block h-full">
                <motion.div
                  variants={itemVariants}
                  whileHover={{ y: -5 }}
                  className={`group relative h-full p-6 bg-white dark:bg-zinc-900 border border-green-100 dark:border-white/10 rounded-2xl shadow-sm hover:shadow-xl hover:border-green-300 dark:hover:border-green-700 transition-all duration-300 overflow-hidden ${isArabic ? 'text-right' : ''}`}
                >
                  {/* Background Hover Effect */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-10 rounded-full blur-2xl -mr-10 -mt-10 transition-opacity duration-500`} />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className={`flex justify-between items-start mb-4 ${isArabic ? 'flex-row-reverse' : ''}`}>
                      <div className={`p-3 rounded-xl text-white ${item.color} shadow-lg shadow-gray-200 dark:shadow-none`}>
                        {item.icon}
                      </div>
                      <ArrowRight className={`text-gray-300 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors ${isArabic ? 'rotate-180' : ''}`} size={20} />
                    </div>
                    
                    <h3 className="text-lg font-bold text-green-900 dark:text-white mb-2 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </motion.div>
    </main>
  );
}
