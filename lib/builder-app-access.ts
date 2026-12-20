import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { currentBuilderUser } from '@/lib/builder-auth';

export async function requireBuilderAppAccess() {
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get('user-agent') || '';
  const isMifiTechAndroidApp = /MifiTechAndroidApp\//i.test(userAgent);
  const user = await currentBuilderUser();
  if (!user) redirect(isMifiTechAndroidApp ? '/' : '/builder/login');
  const isAndroidBrowser = /Android/i.test(userAgent);
  const isMifiTechAndroidApp = /MifiTechAndroidApp\//i.test(userAgent);

  if (isAndroidBrowser && !isMifiTechAndroidApp) {
    redirect('/builder/install');
  }
}
