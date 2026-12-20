import BuilderApp from '../../../BuilderApp';
import { requireBuilderAppAccess } from '@/lib/builder-app-access';

export default async function EditorPage({ params }: { params: Promise<{ siteId: string }> }) {
  await requireBuilderAppAccess();
  const { siteId } = await params;
  return <BuilderApp mode="editor" siteId={siteId} />;
}
