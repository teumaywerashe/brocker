import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { apiFetch } from '@/lib/api';
import type { Listing } from '@/lib/types';
import ListingForm from '@/app/_components/ListingForm';
import type { ListingFormState } from '@/app/_components/ListingForm';
import { updateListingAction } from '@/lib/actions/listings';

export default async function EditListingPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== 'owner') redirect('/login');

  const { id } = await props.params;

  let listing: Listing;
  try {
    listing = await apiFetch<Listing>(`/api/houses/${id}`, { token: session.token });
  } catch (err: unknown) {
    const e = err as { status?: number };
    if (e.status === 404) notFound();
    throw err;
  }

  if (listing.ownerId !== session.userId) redirect('/dashboard');

  // Bind the id into the action
  const boundAction = updateListingAction.bind(null, id);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit listing</h1>
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <ListingForm
          action={boundAction as (state: ListingFormState, formData: FormData) => Promise<ListingFormState>}
          listing={listing}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}
