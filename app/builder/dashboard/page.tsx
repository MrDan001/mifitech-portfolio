import Dashboard from './Dashboard';
import { requireBuilderAppAccess } from '@/lib/builder-app-access';

export const metadata = { title: 'Your websites | MifiTech Builder', robots: { index: false, follow: false } };

export default async function DashboardPage() {
  await requireBuilderAppAccess();
  return <Dashboard />;
}
