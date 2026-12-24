import { BusinessPage, businessMetadata } from '@/lib/businessPage';

export const metadata = businessMetadata('ar');

export default function Page() {
  return <BusinessPage lang="ar" />;
}
