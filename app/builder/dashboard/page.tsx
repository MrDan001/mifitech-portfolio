import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import BuilderApp from '../BuilderApp';
import { currentBuilderUser } from '@/lib/builder-auth';

export default async function DashboardPage() {
  const user = await currentBuilderUser();
  if (!user) redirect('/builder/login');

  const requestHeaders = await headers();
  const userAgent = requestHeaders.get('user-agent') || '';
  const isAndroidBrowser = /Android/i.test(userAgent);
  const isMifiTechAndroidApp = /MifiTechAndroidApp\//i.test(userAgent);

  // Android users continue in the app. Desktop and iPhone web access remain unchanged.
  if (isAndroidBrowser && !isMifiTechAndroidApp) {
    redirect('/builder/install');
  }

  return <BuilderApp mode="dashboard" />;
}
