// src\app\[lang]\admin\components\AdminNav.tsx
import Link from "next/link";

export default function AdminNav() {
  return (
    <aside className="w-60 min-h-screen bg-green-900 text-white p-6 space-y-6">
      <Link href="/admin">Dashboard</Link>
      <Link href="/admin/users">Users</Link>
      <Link href="/admin/orders">Orders</Link>
      <Link href="/admin/designs">Designs</Link>
      <Link href="/admin/products">Products</Link>
      <Link href="/">Back to site</Link>
    </aside>
  );
}
