import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { apiFetch } from '@/lib/api';
import type { ListingsResponse } from '@/lib/types';
import DashboardActions from '@/app/_components/DashboardActions';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session || session.role !== 'owner') redirect('/login');

  const data = await apiFetch<ListingsResponse>(
    `/api/houses?owner=me&pageSize=100`,
    { token: session.token }
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My listings</h1>
          <p className="text-sm text-gray-500 mt-1">{data.total} listing{data.total !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/listings/new" className="btn-primary">+ Add listing</Link>
      </div>

      {data.listings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
          <p className="text-gray-500">You haven&apos;t created any listings yet.</p>
          <Link href="/listings/new" className="btn-primary inline-flex">Create your first listing</Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
          {data.listings.map(listing => (
            <div key={listing._id} className="p-4 flex items-start justify-between gap-4 flex-wrap">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/listings/${listing._id}`}
                    className="font-semibold text-gray-900 hover:text-blue-700 truncate"
                  >
                    {listing.title}
                  </Link>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    listing.status === 'rented'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {listing.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{listing.locationName} · ${listing.price.toLocaleString()}/mo · {listing.size} m²</p>
              </div>
              <DashboardActions listing={listing} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
