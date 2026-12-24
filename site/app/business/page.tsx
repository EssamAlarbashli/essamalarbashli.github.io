import { BusinessPage, businessMetadata } from '@/lib/businessPage';

export const metadata = businessMetadata('en');

export default function Page() {
  return <BusinessPage lang="en" />;
}
