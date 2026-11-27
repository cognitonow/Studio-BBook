
import {DiscoverPageClient} from '@/components/discover-page-client';
import { getProviders } from '@/app/actions/providers';
import { getUser } from '@/lib/get-user-server';

export const dynamic = 'force-dynamic';

export default async function DiscoverPage() {
    const providers = await getProviders();
    const user = await getUser();
    const favouritedProviderIds = user?.favouriteProviders || [];

  return (
    <DiscoverPageClient providers={providers} favouritedProviderIds={favouritedProviderIds} />
  );
}
