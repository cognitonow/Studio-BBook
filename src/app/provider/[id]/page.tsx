
import {getProviderByUserId, getBookingHistoryForProvider} from '@/app/actions/providers';

export default async function ProviderDetailPage({params}: { params: { id: string } }) {
  const provider = await getProviderByUserId(params.id);
  const bookingHistory = await getBookingHistoryForProvider(params.id);

  if (!provider) {
    return <div>Provider not found.</div>;
  }

  return <div>Provider Detail Page</div>;
}
