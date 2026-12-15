"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Filter, X, Loader2, 
  ChevronDown, ArrowUpDown, Layers, Check
} from "lucide-react";

// --- Types ---
interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  images: string;
  onSale: boolean;
  featured: boolean;
  available: boolean;
  designEnabled?: boolean;
  createdAt: string;
  categoryId: string | null;
  category?: { name: string };
}

interface ProductsPageProps {
  dict: any;
  lang: string; // ✅ تم إضافة lang هنا
}

export default function ProductsPage({ dict, lang }: ProductsPageProps) {
  const isArabic = lang === "ar"; // ✅ معرفة اللغة الحالية
  const productsDict = dict?.ProductsPage || {};
  
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States Filters
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [filterSale, setFilterSale] = useState(false);
  const [designFilter, setDesignFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // --- Helpers ---
  const parseImages = (imagesStr: string): string[] => {
    if (!imagesStr) return [];
    try {
      if (imagesStr.startsWith('[') || imagesStr.startsWith('"')) {
        const parsed = JSON.parse(imagesStr);
        return Array.isArray(parsed) ? parsed : [parsed];
      }
      return [imagesStr];
    } catch (e) { return []; }
  };

  const formatPrice = (price: number) => 
    new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD' }).format(price);

  // --- Fetch Data ---
  useEffect(() => {
    async function fetchData() {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch("/api/admin/products"),
          fetch("/api/admin/categories")
        ]);

        if (productsRes.ok) {
          const data = await productsRes.json();
          const available = Array.isArray(data) ? data.filter((p: Product) => p.available) : [];
          setProducts(available);
          setFilteredProducts(available);
        }

        if (categoriesRes.ok) {
          const cats = await categoriesRes.json();
          setCategories(Array.isArray(cats) ? cats : []);
        }

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // --- Filtering Logic ---
  useEffect(() => {
    let result = [...products];

    // 1. Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description?.toLowerCase().includes(q)
      );
    }

    // 2. Filter by Sale
    if (filterSale) {
      result = result.filter(p => p.onSale);
    }

    // 3. Filter by Design Availability
    if (designFilter === "enabled") {
      result = result.filter((p) => p.designEnabled !== false);
    } else if (designFilter === "disabled") {
      result = result.filter((p) => p.designEnabled === false);
    }

    // 4. Filter by Category
    if (selectedCategory) {
      result = result.filter(p => p.categoryId === selectedCategory);
    }

    // 5. Sort
    switch (sort) {
      case "price-asc": result.sort((a, b) => a.price - b.price); break;
      case "price-desc": result.sort((a, b) => b.price - a.price); break;
      case "newest": default: result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); break;
    }

    setFilteredProducts(result);
  }, [products, search, sort, filterSale, designFilter, selectedCategory]);

  // --- Components ---
  const FilterContent = () => (
    <div className="space-y-8 pr-2">
      {/* Search */}
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
          {productsDict.search_title || (isArabic ? "بحث" : "Recherche")}
        </h3>
        <div className="relative group">
          <input 
            type="text" 
            placeholder={productsDict.search_placeholder || (isArabic ? "ابحث..." : "Chercher...")}
            className={`w-full ${isArabic ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm focus:ring-2 focus:ring-[#14532d] focus:border-[#14532d] transition-all outline-none`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className={`absolute ${isArabic ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#14532d] transition-colors w-4 h-4`} />
        </div>
      </div>

      {/* Categories Filter */}
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
          <Layers size={14}/>
          {productsDict.categories || (isArabic ? "التصنيفات" : "Catégories")}
        </h3>
        <div className="space-y-1">
          <button 
            onClick={() => setSelectedCategory("")}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${selectedCategory === "" ? 'bg-[#14532d] text-white font-bold shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
          >
            <span>{productsDict.all_categories || (isArabic ? "عرض الكل" : "Tout voir")}</span>
            {selectedCategory === "" && <Check size={14} />}
          </button>
          
          {categories.map((cat) => (
            <button 
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${selectedCategory === cat.id ? 'bg-[#14532d] text-white font-bold shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
            >
              <span>{cat.name}</span>
              {selectedCategory === cat.id && <Check size={14} />}
            </button>
          ))}
        </div>
      </div>

      {/* Offers */}
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
          {productsDict.offers || (isArabic ? "العروض" : "Offres")}
        </h3>
        <label className="flex items-center gap-3 cursor-pointer p-3 border border-gray-200 dark:border-white/10 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-all group">
          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${filterSale ? 'bg-[#14532d] border-[#14532d]' : 'border-gray-300 dark:border-gray-600 group-hover:border-[#14532d]'}`}>
             {filterSale && <Check size={12} className="text-white" />}
          </div>
          <input type="checkbox" className="hidden" checked={filterSale} onChange={(e) => setFilterSale(e.target.checked)} />
          <span className={`text-sm font-medium transition-colors ${filterSale ? 'text-[#14532d] dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>
            {productsDict.on_sale || (isArabic ? "في العرض" : "En Promotion")}
          </span>
        </label>
      </div>

      {/* Design Personalization Filter */}
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
          {productsDict.design_filter_title || (isArabic ? "التخصيص" : "Personnalisation")}
        </h3>
        <div className="space-y-2">
          {[
            { value: "all", label: productsDict.design_filter_all || (isArabic ? "الكل" : "Tous") },
            { value: "enabled", label: productsDict.design_filter_enabled || (isArabic ? "تصميم شخصي ممكن" : "Design personnalisé possible") },
            { value: "disabled", label: productsDict.design_filter_disabled || (isArabic ? "تصميم شخصي غير ممكن" : "Design personnalisé non possible") },
          ].map((option) => (
            <label key={option.value} className="flex items-center gap-3 cursor-pointer group hover:bg-gray-50 dark:hover:bg-white/5 p-2 rounded-lg transition-colors">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${designFilter === option.value ? 'border-[#14532d] dark:border-green-500' : 'border-gray-300 dark:border-gray-600'}`}>
                {designFilter === option.value && <div className="w-2 h-2 rounded-full bg-[#14532d] dark:bg-green-500" />}
              </div>
              <input
                type="radio"
                name="designFilter"
                className="hidden"
                value={option.value}
                checked={designFilter === option.value}
                onChange={(e) => setDesignFilter(e.target.value as "all" | "enabled" | "disabled")}
              />
              <span className={`text-sm ${designFilter === option.value ? 'font-bold text-[#14532d] dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wider">
          {productsDict.sort_by || (isArabic ? "ترتيب حسب" : "Trier par")}
        </h3>
        <div className="space-y-2">
          {[
            { label: productsDict.sort_newest || (isArabic ? "الأحدث" : "Nouveautés"), value: "newest" },
            { label: productsDict.sort_price_asc || (isArabic ? "السعر من الأقل" : "Prix croissant"), value: "price-asc" },
            { label: productsDict.sort_price_desc || (isArabic ? "السعر من الأعلى" : "Prix décroissant"), value: "price-desc" },
          ].map((option) => (
            <label key={option.value} className="flex items-center gap-3 cursor-pointer group hover:bg-gray-50 dark:hover:bg-white/5 p-2 rounded-lg transition-colors">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${sort === option.value ? 'border-[#14532d] dark:border-green-500' : 'border-gray-300 dark:border-gray-600'}`}>
                {sort === option.value && <div className="w-2 h-2 rounded-full bg-[#14532d] dark:bg-green-500" />}
              </div>
              <input type="radio" name="sort" className="hidden" value={option.value} onChange={(e) => setSort(e.target.value)} />
              <span className={`text-sm ${sort === option.value ? 'font-bold text-[#14532d] dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-black pt-27 pb-20 transition-colors duration-300">
      
      {/* Mobile Filter Button */}
      <div className="lg:hidden px-4 mb-6 sticky top-24 z-30">
        <button onClick={() => setShowMobileFilters(true)} className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-[#121212] border border-gray-200 dark:border-white/10 rounded-xl shadow-lg shadow-gray-100/50 dark:shadow-none">
          <span className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Filter size={18} /> 
            {productsDict.filters || (isArabic ? "فلاتر" : "Filtres")} ({filteredProducts.length})
          </span>
          <ChevronDown size={18} className="text-gray-400" />
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-32">
              <div className="flex items-center gap-2 mb-8 pb-4 border-b border-gray-200 dark:border-white/10">
                <Filter className="text-[#14532d] dark:text-green-500" size={20} />
                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                  {productsDict.filters || (isArabic ? "فلاتر" : "Filtres")}
                </h2>
              </div>
              <FilterContent />
            </div>
          </aside>

          {/* Mobile Filters Modal */}
          <AnimatePresence>
            {showMobileFilters && (
              <>
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }} 
                  className="fixed inset-0 bg-black/60 z-[60] lg:hidden backdrop-blur-sm" 
                  onClick={() => setShowMobileFilters(false)} 
                />
                <motion.div 
                  initial={{ x: isArabic ? "-100%" : "100%" }} 
                  animate={{ x: 0 }} 
                  exit={{ x: isArabic ? "-100%" : "100%" }} 
                  transition={{ type: "spring", damping: 25, stiffness: 200 }} 
                  className={`fixed inset-y-0 ${isArabic ? 'right-0' : 'left-0'} w-[85%] max-w-sm bg-white dark:bg-[#121212] z-[70] lg:hidden shadow-2xl p-6 overflow-y-auto`}
                >
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <Filter size={20}/> {productsDict.filters || (isArabic ? "فلاتر" : "Filtres")}
                    </h2>
                    <button onClick={() => setShowMobileFilters(false)} className="p-2 bg-gray-100 dark:bg-white/10 rounded-full hover:rotate-90 transition-transform">
                      <X size={20} className="text-gray-600 dark:text-white" />
                    </button>
                  </div>
                  <FilterContent />
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/10 sticky bottom-0 bg-white dark:bg-[#121212] pb-4">
                    <button onClick={() => setShowMobileFilters(false)} className="w-full py-4 bg-[#14532d] text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform">
                      {productsDict.apply_filters || (isArabic ? "عرض" : "Afficher")} {filteredProducts.length} {productsDict.results || (isArabic ? "نتيجة" : "résultats")}
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Product Grid */}
          <main className="flex-1">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
              <div>
                 <h1 className="text-3xl font-black text-[#14532d] dark:text-white tracking-tight">
                   {productsDict.title || (isArabic ? "منتجاتنا" : "Nos Produits")}
                 </h1>
                 <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                   {productsDict.subtitle || (isArabic ? "اكتشف مجموعتنا الحصرية" : "Découvrez notre collection exclusive")} ({filteredProducts.length} {productsDict.articles || (isArabic ? "منتج" : "articles")})
                 </p>
              </div>
              
              <div className="hidden lg:flex items-center gap-2 text-sm bg-white dark:bg-[#121212] px-4 py-2 rounded-xl border border-gray-100 dark:border-white/10 shadow-sm">
                <ArrowUpDown size={14} className="text-gray-400"/>
                <span className="text-gray-500">
                  {productsDict.sort_by || (isArabic ? "ترتيب حسب" : "Trier par")}: 
                </span>
                <select 
                  value={sort} 
                  onChange={(e) => setSort(e.target.value)} 
                  className="bg-transparent font-bold text-gray-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="newest" className="dark:bg-black">
                    {productsDict.sort_newest || (isArabic ? "الأحدث" : "Nouveautés")}
                  </option>
                  <option value="price-asc" className="dark:bg-black">
                    {productsDict.sort_price_asc || (isArabic ? "السعر من الأقل" : "Prix croissant")}
                  </option>
                  <option value="price-desc" className="dark:bg-black">
                    {productsDict.sort_price_desc || (isArabic ? "السعر من الأعلى" : "Prix décroissant")}
                  </option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32">
                <Loader2 className="w-10 h-10 animate-spin text-[#14532d] mb-4" />
                <p className="text-gray-400 animate-pulse">
                  {productsDict.loading || (isArabic ? "جاري تحميل المنتجات..." : "Chargement des produits...")}
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#121212] rounded-3xl border border-dashed border-gray-200 dark:border-white/10">
                <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {productsDict.no_results || (isArabic ? "لم يتم العثور على نتائج" : "Aucun résultat trouvé")}
                </h3>
                <p className="text-gray-500 font-medium text-sm mt-1">
                  {productsDict.no_results_desc || (isArabic ? "حاول تعديل معايير البحث الخاصة بك." : "Essayez de modifier vos critères de recherche.")}
                </p>
                <button 
                  onClick={() => {
                    setSearch(""); 
                    setFilterSale(false); 
                    setDesignFilter("all");
                    setSelectedCategory("");
                  }} 
                  className="mt-6 px-6 py-2 bg-[#14532d] text-white rounded-lg font-bold text-sm hover:bg-green-800 transition-colors shadow-lg shadow-green-900/20"
                >
                  {productsDict.reset_filters || (isArabic ? "إعادة تعيين الفلاتر" : "Réinitialiser les filtres")}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10 sm:gap-8">
                <AnimatePresence>
                  {filteredProducts.map((product, index) => {
                    const images = parseImages(product.images);
                    const mainImage = images[0] || "/placeholder.png";

                    return (
                      <motion.div 
                        key={product.id} 
                        layout 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, scale: 0.95 }} 
                        transition={{ duration: 0.4, delay: index * 0.05 }} 
                        className="group"
                      >
                        <Link href={`/${lang}/products/${product.id}`} className="block h-full">
                          <div className="relative aspect-[4/5] sm:aspect-square bg-white dark:bg-[#121212] rounded-3xl overflow-hidden mb-4 shadow-sm border border-gray-100 dark:border-white/5 group-hover:shadow-xl group-hover:shadow-green-900/5 group-hover:border-green-500/20 transition-all duration-300">
                            
                            {/* Product Image */}
                            <Image 
                              src={mainImage} 
                              alt={product.name} 
                              fill 
                              className="object-cover object-center transition-transform duration-700 group-hover:scale-110" 
                            />
                            
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
                            
                            {/* Badges */}
                            <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
                              {product.onSale && (
                                <span className="bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-sm tracking-wide">
                                  {productsDict.promo_badge || (isArabic ? "عرض" : "PROMO")}
                                </span>
                              )}
                              {product.featured && (
                                <span className="bg-yellow-400 text-black text-[10px] font-black px-2.5 py-1 rounded-lg shadow-sm tracking-wide flex items-center gap-1">
                                  {productsDict.featured_badge || (isArabic ? "مميز" : "TOP")}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Product Info */}
                          <div className="space-y-1 px-1">
                            {/* Category Name */}
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-md">
                                {product.category?.name || productsDict.general_category || (isArabic ? "عام" : "Général")}
                              </span>
                            </div>
                            
                            <h3 className="font-bold text-gray-900 dark:text-white truncate text-base group-hover:text-[#14532d] dark:group-hover:text-green-400 transition-colors">
                              {product.name}
                            </h3>
                            
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate pb-1">
                              {product.description || productsDict.quality_default || (isArabic ? "جودة ممتازة مضمونة" : "Qualité premium garantie")}
                            </p>
                            
                            <div className="flex items-center gap-2 pt-1">
                              <span className="font-black text-[#14532d] dark:text-white text-lg">
                                {formatPrice(product.price)}
                              </span>
                              {product.onSale && product.oldPrice && (
                                <span className="text-xs text-gray-400 line-through decoration-red-500 decoration-2 font-medium">
                                  {formatPrice(product.oldPrice)}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
