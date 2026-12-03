import { redirect } from 'next/navigation';
import { requireOwnerSession } from '@/lib/auth';
import { getAllCategories, getAllItemsForAdmin } from '@/lib/queries';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const auth = await requireOwnerSession();
  if (!auth.ok) {
    redirect(auth.status === 403 ? '/admin/login?error=not_owner' : '/admin/login');
  }

  const [items, categories] = await Promise.all([
    getAllItemsForAdmin(),
    getAllCategories(),
  ]);

  return <AdminDashboard ownerEmail={auth.email} initialItems={items} initialCategories={categories} />;
}
