"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Search, 
  Trash2, 
  Shield, 
  ShieldAlert, 
  User as UserIcon, 
  Mail, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Users
} from "lucide-react";
import Image from "next/image";

// --- Types ---
interface User {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  role: "USER" | "ADMIN";
  disabled: boolean;
}

type ActionType = "UPDATE_ROLE" | "UPDATE_STATUS" | "DELETE" | null;

interface ModalState {
  isOpen: boolean;
  type: ActionType;
  userId: string | null;
  userName: string | null;
  newValue?: any;
}

interface Dict {
  title: string;
  subtitle: string;
  back_to_admin: string;
  search_placeholder: string;
  table_user: string;
  table_email: string;
  table_role: string;
  table_status: string;
  table_actions: string;
  role_user: string;
  role_admin: string;
  status_active: string;
  status_disabled: string;
  delete_title: string;
  delete_confirm: string;
  delete_irreversible: string;
  role_change_confirm: string;
  status_change_confirm: string;
  status_activate: string;
  status_deactivate: string;
  status_account: string;
  cancel: string;
  confirm: string;
  no_users: string;
  loading: string;
  delete_button_title: string;
}

interface AdminUsersProps {
  dict: Dict;
  lang: string;
}

export default function AdminUsers({ dict, lang }: AdminUsersProps) {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    type: null,
    userId: null,
    userName: null,
  });

  async function fetchUsers() {
    try {
      const res = await fetch("/api/admin/users?limit=100");
      if (!res.ok) throw new Error("Erreur API");
      const responseData = await res.json();

      if (responseData.success && responseData.data && Array.isArray(responseData.data.users)) {
        setUsers(responseData.data.users);
        setFilteredUsers(responseData.data.users);
      } else {
        setUsers([]);
        setFilteredUsers([]);
      }
    } catch (error) {
      console.error(error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!Array.isArray(users)) return;
    const results = users.filter(user => 
      (user.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (user.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(results);
  }, [searchTerm, users]);

  const requestAction = (type: ActionType, user: User, newValue?: any) => {
    if (type === "UPDATE_ROLE" && user.role === newValue) return;
    if (type === "UPDATE_STATUS" && user.disabled === newValue) return;

    setModal({
      isOpen: true,
      type,
      userId: user.id,
      userName: user.name || user.email || "Utilisateur",
      newValue
    });
  };

  const confirmAction = async () => {
    if (!modal.userId || !modal.type) return;

    const { userId, type, newValue } = modal;
    
    setModal({ ...modal, isOpen: false });

    try {
      if (type === "DELETE") {
        setUsers(prev => prev.filter(u => u.id !== userId));
        setFilteredUsers(prev => prev.filter(u => u.id !== userId));
        await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      } 
      else if (type === "UPDATE_ROLE") {
        const updates = { role: newValue };
        updateUI(userId, updates);
        await apiPatch(userId, updates);
      } 
      else if (type === "UPDATE_STATUS") {
        const updates = { disabled: newValue };
        updateUI(userId, updates);
        await apiPatch(userId, updates);
      }
    } catch (error) {
      console.error("Action failed", error);
      fetchUsers();
    }
  };

  const updateUI = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    setFilteredUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  const apiPatch = async (id: string, body: any) => {
    await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  };

  const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", duration: 0.4 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
  };

  return (
    <div className="pt-28 px-4 md:px-10 pb-20 max-w-7xl mx-auto relative min-h-screen bg-[#f9f8f4] dark:bg-black">

      {/* --- BACK BUTTON --- */}
      <button 
        onClick={() => router.push(`/${lang}/admin`)}
        className="mb-6 flex items-center gap-2 text-gray-500 hover:text-[#14532d] dark:text-gray-400 dark:hover:text-white transition-colors font-bold text-sm"
      >
        <ArrowLeft size={18} />
        {dict.back_to_admin}
      </button>

      {/* --- MODAL --- */}
      <AnimatePresence>
        {modal.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setModal({ ...modal, isOpen: false })}
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
            />
            
            <motion.div 
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative w-full max-w-md bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10"
            >
              <div className="p-8 text-center">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    modal.type === 'DELETE' 
                    ? 'bg-red-100 text-red-600 dark:bg-red-900/30' 
                    : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                }`}>
                  {modal.type === 'DELETE' ? <Trash2 size={28} /> : <AlertTriangle size={28} />}
                </div>

                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">{dict.delete_title}</h3>
                
                <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed text-sm">
                  {modal.type === 'DELETE' && (
                    <>{dict.delete_confirm} <span className="font-bold text-gray-900 dark:text-white">{modal.userName}</span> ? <br/> {dict.delete_irreversible}</>
                  )}
                  {modal.type === 'UPDATE_ROLE' && (
                    <>{dict.role_change_confirm} <span className="font-bold">{modal.userName}</span> {dict.status_account} <span className="font-bold text-purple-600">{modal.newValue === 'ADMIN' ? dict.role_admin : dict.role_user}</span> ?</>
                  )}
                  {modal.type === 'UPDATE_STATUS' && (
                    <>{dict.status_change_confirm} {modal.newValue ? <span className="font-bold text-red-600">{dict.status_deactivate}</span> : <span className="font-bold text-green-600">{dict.status_activate}</span>} {dict.status_account} <span className="font-bold">{modal.userName}</span> ?</>
                  )}
                </p>

                <div className="flex gap-3">
                  <button 
                    onClick={() => setModal({ ...modal, isOpen: false })}
                    className="flex-1 py-3 rounded-xl font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 transition-colors"
                  >
                    {dict.cancel}
                  </button>
                  <button 
                    onClick={confirmAction}
                    className={`flex-1 py-3 rounded-xl text-white font-bold shadow-lg transition-transform active:scale-95 ${
                      modal.type === 'DELETE' 
                        ? 'bg-red-600 hover:bg-red-700 shadow-red-900/20' 
                        : 'bg-[#14532d] hover:bg-green-800 shadow-green-900/20'
                    }`}
                  >
                    {dict.confirm}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-[#14532d] dark:text-white tracking-tight flex items-center gap-3">
            <Users className="text-green-600" size={32} />
            {dict.title}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">
            {dict.subtitle.replace("{count}", users.length.toString())}
          </p>
        </div>

        <div className="relative w-full md:w-80 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-green-600 transition-colors" />
          </div>
          <input
            type="text"
            placeholder={dict.search_placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-11 pr-4 py-3.5 border border-gray-200 dark:border-white/10 rounded-2xl bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all shadow-sm font-medium"
          />
        </div>
      </div>

      {/* --- TABLE --- */}
      <div className="bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 bg-gray-50/80 dark:bg-white/5 border-b border-gray-100 dark:border-white/5 py-5 px-6 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <div className="col-span-4 md:col-span-3">{dict.table_user}</div>
          <div className="col-span-4 md:col-span-4 hidden md:block">{dict.table_email}</div>
          <div className="col-span-3 md:col-span-2 text-center">{dict.table_role}</div>
          <div className="col-span-3 md:col-span-2 text-center">{dict.table_status}</div>
          <div className="col-span-2 md:col-span-1 text-right">{dict.table_actions}</div>
        </div>

        <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
          ) : !Array.isArray(filteredUsers) || filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
              <UserIcon size={48} className="opacity-20" />
              <p>{dict.no_users}</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {filteredUsers.map((user) => (
                <div key={user.id} className="grid grid-cols-12 items-center py-4 px-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                  
                  {/* USER INFO */}
                  <div className="col-span-4 md:col-span-3 flex items-center gap-4">
                    <div className="relative w-11 h-11 rounded-full overflow-hidden bg-gray-100 dark:bg-white/10 border border-gray-200 dark:border-white/10 flex-shrink-0">
                      {user.image ? (
                        <Image src={user.image} alt="avatar" fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400"><UserIcon size={20} /></div>
                      )}
                    </div>
                    <div className="truncate pr-2">
                      <p className="font-bold text-gray-900 dark:text-white truncate text-sm">{user.name || "Sans nom"}</p>
                      <p className="text-xs text-gray-500 md:hidden truncate">{user.email}</p>
                    </div>
                  </div>

                  {/* EMAIL */}
                  <div className="col-span-4 hidden md:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 truncate pr-4">
                    <Mail size={14} className="opacity-50" />
                    <span className="truncate font-medium">{user.email}</span>
                  </div>

                  {/* ROLE SELECTOR (BADGE STYLE) */}
                  <div className="col-span-3 md:col-span-2 flex justify-center relative">
                     <div className="relative inline-block text-left w-32">
                        <select 
                           value={user.role}
                           onChange={(e) => requestAction("UPDATE_ROLE", user, e.target.value)}
                           className={`w-full appearance-none pl-9 pr-8 py-2 text-xs font-bold rounded-xl border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 text-center transition-all
                             ${user.role === 'ADMIN' 
                               ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800' 
                               : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/10 dark:text-blue-300 dark:border-blue-800/50'}
                           `}
                        >
                           <option value="USER">{dict.role_user}</option>
                           <option value="ADMIN">{dict.role_admin}</option>
                        </select>
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                           {user.role === 'ADMIN' ? <ShieldAlert size={14} className={user.role === 'ADMIN' ? 'text-purple-600 dark:text-purple-300' : ''} /> : <Shield size={14} className={user.role === 'USER' ? 'text-blue-600 dark:text-blue-300' : ''} />}
                        </div>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                           <ChevronDown size={12} className="opacity-50" />
                        </div>
                     </div>
                  </div>

                  {/* STATUS SELECTOR (BADGE STYLE) */}
                  <div className="col-span-3 md:col-span-2 flex justify-center">
                    <div className="relative inline-block text-left w-32">
                        <select 
                           value={user.disabled ? "disabled" : "active"}
                           onChange={(e) => requestAction("UPDATE_STATUS", user, e.target.value === "disabled")}
                           className={`w-full appearance-none pl-9 pr-8 py-2 text-xs font-bold rounded-xl border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 text-center transition-all
                             ${!user.disabled 
                               ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800' 
                               : 'bg-red-50 text-red-600 border-red-200 dark:bg-red-900/10 dark:text-red-300 dark:border-red-800/50'}
                           `}
                        >
                           <option value="active">{dict.status_active}</option>
                           <option value="disabled">{dict.status_disabled}</option>
                        </select>
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                           {!user.disabled ? <CheckCircle2 size={14} className="text-green-600 dark:text-green-300" /> : <XCircle size={14} className="text-red-600 dark:text-red-300" />}
                        </div>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                           <ChevronDown size={12} className="opacity-50" />
                        </div>
                     </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="col-span-2 md:col-span-1 flex justify-end">
                    <button
                      onClick={() => requestAction("DELETE", user)}
                      className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                      title={dict.delete_button_title}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}