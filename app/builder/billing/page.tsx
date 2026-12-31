import { requireBuilderAppAccess } from '@/lib/builder-app-access';
import BillingScreen from './BillingScreen';

export const metadata = { title: 'Billing', robots: { index: false, follow: false } };

export default async function BillingPage() {
  await requireBuilderAppAccess();
  return <BillingScreen />;
}
