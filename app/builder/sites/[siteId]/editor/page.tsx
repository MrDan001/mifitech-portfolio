import Editor from './Editor';
import { requireBuilderAppAccess } from '@/lib/builder-app-access';

export const metadata = { title: 'Edit your website | MifiTech Builder', robots: { index: false, follow: false } };

export default async function EditorPage({ params }: { params: Promise<{ siteId: string }> }) {
  await requireBuilderAppAccess();
  const { siteId } = await params;
  return <Editor siteId={siteId} />;
}
