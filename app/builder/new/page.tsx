import BuilderApp from '../BuilderApp';
import { requireBuilderAppAccess } from '@/lib/builder-app-access';

export default async function NewSitePage() {
  await requireBuilderAppAccess();
  return <BuilderApp mode="new" />;
}
