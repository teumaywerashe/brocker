import { Suspense } from 'react';
import { apiFetch } from '@/lib/api';
import type { ListingsResponse } from '@/lib/types';
import ListingCard from './_components/ListingCard';
import FilterSidebar from './_components/FilterSidebar';
import Link from 'next/link';

interface HomeProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

async function ListingsGrid({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const params = new URLSearchParams();
  const allowed = ['page', 'pageSize', 'priceMin', 'priceMax', 'location', 'size', 'status', 'keyword', 'sortBy'];
  for (const key of allowed) {
    if (searchParams[key]) params.set(key, searchParams[key]!);
  }
  if (!params.has('pageSize')) params.set('pageSize', '12');

  const isDefaultArea = !searchParams['location'];

  let data: ListingsResponse;
  try {
    data = await apiFetch<ListingsResponse>(`/api/houses?${params.toString()}`);
  } catch {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
        <p className="text-gray-600 font-medium">Could not reach the server</p>
        <p className="text-sm text-gray-400">Make sure the backend is running on port 5000, then refresh.</p>
      </div>
    );
  }
  const { listings, total, page, pageSize } = data;
  const totalPages = Math.ceil(total / pageSize);

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-2">
        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <p className="text-gray-500 font-medium">No listings found</p>
        <p className="text-sm text-gray-400">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {total} listing{total !== 1 ? 's' : ''}
          {isDefaultArea ? ' around Addis Ababa' : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {listings.map(l => <ListingCard key={l._id} listing={l} />)}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {page > 1 && (
            <Link
              href={`?${new URLSearchParams({ ...searchParams, page: String(page - 1) }).toString()}`}
              className="btn-secondary"
            >
              ← Prev
            </Link>
          )}
          <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
          {page < totalPages && (
            <Link
              href={`?${new URLSearchParams({ ...searchParams, page: String(page + 1) }).toString()}`}
              className="btn-secondary"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default async function HomePage({ searchParams }: HomeProps) {
  const sp = await searchParams;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Find your next home</h1>
        <p className="text-gray-500 text-sm mt-1">
          Rentals around Addis Ababa and beyond — browse, filter, and contact owners directly.
        </p>
      </div>

      {/* Sidebar + grid layout */}
      <div className="flex gap-6 items-start">
        {/* Sidebar (includes mobile toggle) */}
        <Suspense fallback={
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 p-5 h-96 animate-pulse" />
          </aside>
        }>
          <FilterSidebar />
        </Suspense>

        {/* Listings */}
        <div className="flex-1 min-w-0">
          <Suspense fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 bg-white rounded-xl animate-pulse border border-gray-100" />
              ))}
            </div>
          }>
            <ListingsGrid searchParams={sp} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
