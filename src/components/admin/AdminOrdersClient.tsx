"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Truck,
  Clock,
  Download,
  MapPin,
  User,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  X,
  DollarSign,
  TrendingUp,
  Home,
  Building2,
  Loader2,
  ArrowLeft,
  Trash2,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { generateInvoice } from "@/lib/invoiceGenerator";

// --- Types ---
type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

interface OrderItem {
  id: string;
  productName: string;
  productImage?: string | null;
  quantity: number;
  price: number;
  design?: {
    image: string;
    name: string;
    priceSmall: number;
    priceMedium: number;
    priceLarge: number;
  } | null;
}

interface Order {
  id: string;
  name: string;
  wilaya: string;
  baladia: string;
  address?: string;
  delivery: string;
  deliveryType: string;
  phone: string;
  phone2?: string;
  notes?: string;
  paymentMethod: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  updatedAt: string;
  userEmail?: string;
  items: OrderItem[];
}

interface AdminOrdersClientProps {
  lang: string;
  dict: any;
}

export default function AdminOrdersClient({ lang, dict }: AdminOrdersClientProps) {
  const router = useRouter(); 
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");
  const [deliveryFilter, setDeliveryFilter] = useState<"ALL" | "HOME" | "OFFICE">("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // --- 🔥 Delete Modal State ---
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const itemsPerPage = 10;
  const isArabic = lang === "ar";

  // --- Fetch Data ---
  async function loadOrders() {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/orders?t=${Date.now()}`, {
        cache: 'no-store',
        next: { revalidate: 0 }
      });

      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  // --- Update Status ---
  async function updateOrderStatus(orderId: string, newStatus: OrderStatus) {
    const oldOrders = [...orders];
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) =>
        prev ? { ...prev, status: newStatus } : null
      );
    }

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
    } catch (error) {
      setOrders(oldOrders);
      alert("Error updating status");
    }
  }

  // --- 🔥 Confirm Delete Function ---
  const confirmDeleteOrder = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);

    const previousOrders = [...orders];
    setOrders(orders.filter(o => o.id !== orderToDelete));

    try {
      const res = await fetch(`/api/admin/orders/${orderToDelete}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Failed to delete");
      
      if (selectedOrder?.id === orderToDelete) {
        setSelectedOrder(null);
      }
      setOrderToDelete(null);
      router.refresh();

    } catch (error) {
      console.error(error);
      alert("Erreur lors de la suppression");
      setOrders(previousOrders);
    } finally {
      setIsDeleting(false);
    }
  };

  // --- Helper: Download Design ---
  const downloadDesign = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `Print_${filename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      alert("Download Error");
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(isArabic ? "ar-DZ" : "fr-DZ", {
      style: "currency",
      currency: "DZD",
    }).format(amount);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(isArabic ? "ar-DZ" : "fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // Status Colors & Labels
  const statusConfig = {
    PENDING: {
      label: dict.status.PENDING,
      color: "bg-yellow-100 text-yellow-700 border-yellow-200",
      icon: <Clock size={16} />,
    },
    PROCESSING: {
      label: dict.status.PROCESSING,
      color: "bg-blue-100 text-blue-700 border-blue-200",
      icon: <Package size={16} />,
    },
    SHIPPED: {
      label: dict.status.SHIPPED,
      color: "bg-purple-100 text-purple-700 border-purple-200",
      icon: <Truck size={16} />,
    },
    DELIVERED: {
      label: dict.status.DELIVERED,
      color: "bg-green-100 text-green-700 border-green-200",
      icon: <CheckCircle2 size={16} />,
    },
    CANCELLED: {
      label: dict.status.CANCELLED,
      color: "bg-red-100 text-red-700 border-red-200",
      icon: <XCircle size={16} />,
    },
  };

  // --- Stats ---
  const totalRevenue = orders.reduce(
    (acc, curr) => (curr.status !== "CANCELLED" ? acc + curr.total : acc),
    0
  );
  const statusCounts = {
    PENDING: orders.filter((o) => o.status === "PENDING").length,
    PROCESSING: orders.filter((o) => o.status === "PROCESSING").length,
    SHIPPED: orders.filter((o) => o.status === "SHIPPED").length,
    DELIVERED: orders.filter((o) => o.status === "DELIVERED").length,
    CANCELLED: orders.filter((o) => o.status === "CANCELLED").length,
  };

  // --- Filtering ---
  const filteredOrders = orders
    .filter((order) => {
      const q = search.toLowerCase();
      const matchSearch =
        order.name.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.id.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === "ALL" || order.status === statusFilter;
      const matchDelivery =
        deliveryFilter === "ALL" || order.deliveryType === deliveryFilter;

      return matchSearch && matchStatus && matchDelivery;
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  // --- Pagination ---
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- 🔥 NEW: Calculate Design Price Function ---
  // This infers the design price from the total and product prices
  const calculateDesignPrice = (order: Order) => {
    // 1. Sum of base product prices * quantity
    const productsTotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // 2. The difference is (Delivery + Designs)
    // Assuming delivery is handled separately or included in total, we approximate design cost
    const diff = order.total - productsTotal;
    
    // 3. Count items that have a design
    const itemsWithDesignCount = order.items.filter(i => i.design).reduce((sum, item) => sum + item.quantity, 0);
    
    // 4. Distribute difference to designs (if any)
    if (diff > 0 && itemsWithDesignCount > 0) {
      // If delivery cost is stored separately in DB, subtract it here. 
      // For now, we assume difference is mostly design cost.
      return diff / itemsWithDesignCount;
    }
    return 0;
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-beige-50 dark:bg-black">
        <Loader2 className="animate-spin w-10 h-10 text-green-600" />
      </div>
    );

  return (
    <div className={`min-h-screen bg-beige-50 dark:bg-black p-4 md:p-8 pt-28 transition-colors duration-300 ${isArabic ? 'font-cairo' : ''}`}>
      <div className="max-w-7xl mx-auto">
        
        {/* Back Button */}
        <button 
          onClick={() => router.push(`/${lang}/admin`)}
          className="mb-6 flex items-center gap-2 text-gray-500 hover:text-[#14532d] dark:text-gray-400 dark:hover:text-white transition-colors font-medium"
        >
          <ArrowLeft size={20} />
          {dict.back_to_admin || "Retour (العودة)"}
        </button>

        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#14532d] dark:text-white mb-2">
              {dict.title}
            </h1>
            <p className="text-gray-500">
              {dict.subtitle}
            </p>
          </div>
          <button
            onClick={loadOrders}
            className="px-4 py-2 bg-white dark:bg-[#1a1a1a] border rounded-xl hover:bg-gray-50 transition-colors text-sm font-bold shadow-sm"
          >
            {dict.refresh}
          </button>
        </div>

        {/* Global Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-green-100 dark:bg-green-900/30 text-green-700 flex items-center justify-center">
              <DollarSign size={28} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">
                {dict.total_revenue}
              </p>
              <p className="text-3xl font-black text-gray-900 dark:text-white">
                {formatCurrency(totalRevenue)}
              </p>
            </div>
          </div>
          <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-700 flex items-center justify-center">
              <TrendingUp size={28} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">
                {dict.total_orders}
              </p>
              <p className="text-3xl font-black text-gray-900 dark:text-white">
                {orders.length}
              </p>
            </div>
          </div>
        </div>

        {/* Status Filters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {(Object.keys(statusConfig) as OrderStatus[]).map((status) => (
            <div
              key={status}
              onClick={() =>
                setStatusFilter(status === statusFilter ? "ALL" : status)
              }
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                statusFilter === status
                  ? "ring-2 ring-offset-2 ring-green-500 shadow-md bg-white dark:bg-[#252525]"
                  : "bg-white dark:bg-[#1a1a1a] border-gray-100 dark:border-white/10 hover:border-green-200 opacity-80 hover:opacity-100"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div
                  className={`p-2 rounded-xl ${
                    statusConfig[status].color.split(" ")[0]
                  } ${statusConfig[status].color.split(" ")[1]}`}
                >
                  {statusConfig[status].icon}
                </div>
                <span className="text-xl font-black text-gray-900 dark:text-white">
                  {statusCounts[status]}
                </span>
              </div>
              <p className="text-xs font-bold text-gray-500 uppercase">
                {statusConfig[status].label}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-white dark:bg-[#1a1a1a] p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 mb-6 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className={`absolute ${isArabic ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5`} />
            <input
              type="text"
              placeholder={dict.search_placeholder}
              className={`w-full ${isArabic ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-green-500/50 outline-none transition-all`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 p-1 rounded-xl border border-gray-200 dark:border-white/10">
            <button
              onClick={() => setDeliveryFilter("ALL")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                deliveryFilter === "ALL"
                  ? "bg-white dark:bg-black shadow-sm text-green-700"
                  : "text-gray-500"
              }`}
            >
              {dict.filter_all}
            </button>
            <button
              onClick={() => setDeliveryFilter("HOME")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                deliveryFilter === "HOME"
                  ? "bg-white dark:bg-black shadow-sm text-green-700"
                  : "text-gray-500"
              }`}
            >
              <Home size={14} /> {dict.filter_home}
            </button>
            <button
              onClick={() => setDeliveryFilter("OFFICE")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                deliveryFilter === "OFFICE"
                  ? "bg-white dark:bg-black shadow-sm text-green-700"
                  : "text-gray-500"
              }`}
            >
              <Building2 size={14} /> {dict.filter_office}
            </button>
          </div>

          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
              setDeliveryFilter("ALL");
            }}
            className="px-4 py-3 rounded-xl bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 font-bold hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <Filter size={18} />
          </button>
        </div>

        {/* Orders Table */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                <tr>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase">
                    {dict.table_id}
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase">
                    {dict.table_customer}
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase">
                    {dict.table_delivery}
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase">
                    {dict.table_design}
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-500 uppercase">
                    {dict.table_total}
                  </th>
                  <th className="py-4 px-6 text-center text-xs font-bold text-gray-500 uppercase">
                    {dict.table_status}
                  </th>
                  <th className="py-4 px-6 text-right text-xs font-bold text-gray-500 uppercase">
                    {dict.table_actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <span className="font-mono font-bold text-gray-900 dark:text-white">
                        #{order.id.slice(0, 6)}
                      </span>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString(isArabic ? 'ar-DZ' : 'fr-FR')}
                      </p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-bold text-gray-900 dark:text-white text-sm">
                        {order.name}
                      </p>
                      <p className="text-xs text-gray-500">{order.phone}</p>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {order.wilaya}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          {order.deliveryType === "HOME" ? (
                            <Home size={10} />
                          ) : (
                            <Building2 size={10} />
                          )}
                          {order.deliveryType === "HOME"
                            ? dict.delivery_home
                            : dict.delivery_office}
                        </span>
                      </div>
                    </td>

                    {/* Design Column */}
                    <td className="py-4 px-6">
                      {order.items.some((i) => i.design) ? (
                        <div className="flex -space-x-2">
                          {order.items
                            .filter((i) => i.design)
                            .map((i, idx) => (
                              <div
                                key={idx}
                                className="w-8 h-8 rounded-full border-2 border-white dark:border-black bg-gray-100 overflow-hidden relative"
                              >
                                <Image
                                  src={i.design!.image}
                                  fill
                                  alt="design"
                                  className="object-cover"
                                />
                              </div>
                            ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>

                    <td className="py-4 px-6 font-bold text-[#14532d] dark:text-white">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="relative group inline-block">
                        <select
                          className={`appearance-none pl-3 pr-8 py-1 rounded-full text-xs font-bold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                            statusConfig[order.status].color
                          }`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="PENDING">{dict.status.PENDING}</option>
                          <option value="PROCESSING">{dict.status.PROCESSING}</option>
                          <option value="SHIPPED">{dict.status.SHIPPED}</option>
                          <option value="DELIVERED">{dict.status.DELIVERED}</option>
                          <option value="CANCELLED">{dict.status.CANCELLED}</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {order.status === "PENDING" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order.id, "PROCESSING");
                            }}
                            className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors shadow-sm"
                            title="Confirmer"
                          >
                            <Check size={18} />
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => setOrderToDelete(order.id)} 
                          className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                          title={dict.delete_button_title || "Supprimer"}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 dark:border-white/10 flex justify-between items-center bg-gray-50/50 dark:bg-white/5">
            <span className="text-xs text-gray-500">
               {dict.pagination.replace("{current}", currentPage).replace("{total}", totalPages)}
            </span>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="p-2 rounded-lg bg-white border disabled:opacity-50"
              >
                {isArabic ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-2 rounded-lg bg-white border disabled:opacity-50"
              >
                 {isArabic ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* --- 🔥 DELETE CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {orderToDelete && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOrderToDelete(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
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
                <button onClick={() => setOrderToDelete(null)} className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 font-bold text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  {dict.btn_cancel || "Annuler"}
                </button>
                <button onClick={confirmDeleteOrder} disabled={isDeleting} className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-900/20 flex items-center justify-center gap-2">
                  {isDeleting ? <Loader2 className="animate-spin" size={18}/> : <Trash2 size={18}/>}
                  {dict.btn_confirm_delete || "Supprimer"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Detail */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-start bg-gray-50 dark:bg-white/5 sticky top-0 z-10 backdrop-blur-md">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                    {dict.modal_title} {selectedOrder.id.slice(0, 8)}
                    <span
                      className={`text-xs px-2 py-1 rounded-full border ${
                        statusConfig[selectedOrder.status].color
                      }`}
                    >
                      {statusConfig[selectedOrder.status].label}
                    </span>
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 hover:bg-gray-200 rounded-full"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                {/* معلومات العميل */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <User className="text-green-600" /> {dict.client_info_title}
                    </h3>
                    <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_name}</span>{" "}
                        <span className="font-bold">{selectedOrder.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_phone}</span>{" "}
                        <span className="font-mono font-bold">
                          {selectedOrder.phone}
                        </span>
                      </div>
                      {selectedOrder.phone2 && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">{dict.label_phone2}</span>{" "}
                          <span className="font-mono">
                            {selectedOrder.phone2}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_email}</span>{" "}
                        <span>{selectedOrder.userEmail}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <MapPin className="text-blue-600" /> {dict.delivery_info_title}
                    </h3>
                    <div className="bg-gray-50 dark:bg-white/5 p-5 rounded-2xl border border-gray-100 dark:border-white/10 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_wilaya}</span>{" "}
                        <span className="font-bold">
                          {selectedOrder.wilaya}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_commune}</span>{" "}
                        <span>{selectedOrder.baladia || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_type}</span>
                        <span className="font-bold flex items-center gap-1">
                          {selectedOrder.deliveryType === "HOME" ? (
                            <Home size={14} />
                          ) : (
                            <Building2 size={14} />
                          )}
                          {selectedOrder.deliveryType === "HOME"
                            ? dict.delivery_home
                            : dict.delivery_office}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{dict.label_address}</span>{" "}
                        <span className="text-right max-w-[200px] text-xs">
                          {selectedOrder.address || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* قائمة المنتجات مع عرض الديزاين */}
                <div>
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Package className="text-orange-500" /> {dict.items_title} (
                    {selectedOrder.items.length})
                  </h3>
                  <div className="border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-white/5">
                        <tr>
                          <th className="p-3 text-left">{dict.col_product}</th>
                          <th className="p-3 text-center">{dict.col_design}</th>
                          <th className="p-3 text-center">{dict.col_qty}</th>
                          <th className="p-3 text-right">{dict.col_price}</th>
                          <th className="p-3 text-right">{dict.col_total}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                        {selectedOrder.items.map((item, idx) => {
                          // 🔥 Calculate dynamic price for design
                          // Design price = Total line price - (Base product price * Qty) / Qty
                          const inferredDesignPrice = calculateDesignPrice(selectedOrder);
                          const displayDesignPrice = item.design ? inferredDesignPrice : 0;
                          const totalLine = (item.price + displayDesignPrice) * item.quantity;

                          return (
                            <tr
                              key={idx}
                              className="hover:bg-gray-50 dark:hover:bg-white/5"
                            >
                              <td className="py-3 px-4">
                                <p className="text-sm font-bold text-gray-900 dark:text-white">
                                  {item.productName}
                                </p>
                                {item.design && (
                                  <div className="text-xs text-purple-600 mt-1 flex flex-col">
                                    <span className="font-bold">
                                      + {item.design.name}
                                    </span>
                                  </div>
                                )}
                              </td>

                              {/* عمود الديزاين (الصورة) */}
                              <td className="p-3 text-center align-top">
                                {item.design ? (
                                  <div className="flex flex-col items-center gap-1">
                                    <div className="w-10 h-10 relative bg-gray-100 rounded-lg border overflow-hidden">
                                      <Image
                                        src={item.design.image}
                                        fill
                                        alt="design"
                                        className="object-cover"
                                      />
                                    </div>
                                    <button
                                      onClick={() =>
                                        downloadDesign(
                                          item.design!.image,
                                          `Design_${selectedOrder.id}_${idx}`
                                        )
                                      }
                                      className="text-[10px] text-blue-600 hover:underline"
                                    >
                                      {dict.download}
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-gray-400 text-xs">
                                    -
                                  </span>
                                )}
                              </td>

                              <td className="py-3 px-4 text-center text-sm font-bold text-gray-700 dark:text-gray-300">
                                x{item.quantity}
                              </td>

                              {/* عمود السعر */}
                              <td className="py-3 px-4 text-right text-xs">
                                <div className="flex flex-col gap-1 text-gray-600 dark:text-gray-400">
                                  <div className="font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(item.price)}
                                  </div>
                                  {item.design && (
                                    <span className="text-[10px] text-purple-600">
                                      {/* 🔥 Displaying the calculated design price */}
                                      +{formatCurrency(displayDesignPrice)} (Design)
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="py-3 px-4 text-right text-sm font-black text-[#14532d] dark:text-white align-middle">
                                {formatCurrency(totalLine)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-gray-50 dark:bg-white/5 font-bold text-lg">
                        <tr>
                          <td colSpan={4} className="p-4 text-right">
                            {dict.total_pay}
                          </td>
                          <td className="p-4 text-right text-green-600">
                            {formatCurrency(selectedOrder.total)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-white/10">
                  {/* 🔥 زر حذف الطلب من المودال أيضاً */}
                  <button
                    onClick={() => setOrderToDelete(selectedOrder.id)}
                    className="px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-bold flex items-center gap-2 transition-colors mr-auto"
                  >
                    <Trash2 size={18} /> {dict.delete_button_title || "Supprimer"}
                  </button>

                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="px-6 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 text-gray-700 dark:text-white font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    {dict.btn_close}
                  </button>
                  <button
                    onClick={() => {
                      if (!selectedOrder) return;
                      // Calculate the inferred design price to pass to the invoice
                      const designPrice = calculateDesignPrice(selectedOrder);

                      generateInvoice({
                        id: selectedOrder.id,
                        createdAt: selectedOrder.createdAt,
                        name: selectedOrder.name,
                        phone: selectedOrder.phone,
                        wilaya: selectedOrder.wilaya,
                        baladia: selectedOrder.baladia || "",
                        address: selectedOrder.address || "",
                        total: selectedOrder.total,
                        delivery: selectedOrder.delivery,
                        deliveryType: selectedOrder.deliveryType,
                        items: selectedOrder.items.map((i) => ({
                          productName: i.productName,
                          quantity: i.quantity,
                          price: i.price,
                          // Pass calculated price to invoice
                          design: i.design
                            ? {
                                name: i.design.name,
                                price: designPrice, 
                              }
                            : null,
                        })),
                      })
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#14532d] text-white font-bold hover:bg-green-900 transition-colors shadow-lg flex items-center gap-2"
                  >
                    <Download size={18} /> {dict.btn_invoice}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}