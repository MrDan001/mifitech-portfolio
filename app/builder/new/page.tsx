// Path: app/builder/new/page.tsx
import NewSiteWizard from './NewSiteWizard';
import { requireBuilderAppAccess } from '@/lib/builder-app-access';

export const metadata = { title: 'Create your website | MifiTech Builder', robots: { index: false, follow: false } };

export default async function NewSitePage() {
  await requireBuilderAppAccess();
  return <NewSiteWizard />;
}
