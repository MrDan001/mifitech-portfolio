import BuilderApp from '../BuilderApp';
import { requireBuilderAppAccess } from '@/lib/builder-app-access';

export default async function DashboardPage() {
  await requireBuilderAppAccess();
  return <BuilderApp mode="dashboard" />;
}
