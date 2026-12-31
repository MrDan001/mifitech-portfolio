import { requireBuilderAppAccess } from '@/lib/builder-app-access';
import SuccessScreen from './SuccessScreen';

export const metadata = { title: 'Payment', robots: { index: false, follow: false } };

export default async function BillingSuccessPage() {
  await requireBuilderAppAccess();
  return <SuccessScreen />;
}
