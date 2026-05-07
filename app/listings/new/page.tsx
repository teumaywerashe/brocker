import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import ListingForm from '@/app/_components/ListingForm';
import type { ListingFormState } from '@/app/_components/ListingForm';
import { createListingAction } from '@/lib/actions/listings';

export default async function NewListingPage() {
  const session = await getSession();
  if (!session || session.role !== 'owner') redirect('/login');

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add a new listing</h1>
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <ListingForm action={createListingAction as (state: ListingFormState, formData: FormData) => Promise<ListingFormState>} submitLabel="Create listing" />
      </div>
    </div>
  );
}
