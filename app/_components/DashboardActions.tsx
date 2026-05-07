'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { deleteListingAction, updateStatusAction } from '@/lib/actions/listings';
import type { Listing } from '@/lib/types';

export default function DashboardActions({ listing }: { listing: Listing }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const toggleStatus = () => {
    const next = listing.status === 'available' ? 'rented' : 'available';
    startTransition(async () => {
      await updateStatusAction(listing._id, next);
      router.refresh();
    });
  };

  const handleDelete = () => {
    if (!confirm('Delete this listing? This cannot be undone.')) return;
    startTransition(async () => {
      await deleteListingAction(listing._id);
    });
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Link href={`/listings/${listing._id}/edit`} className="btn-secondary text-xs">
        Edit
      </Link>
      <button
        onClick={toggleStatus}
        disabled={pending}
        className="btn-secondary text-xs disabled:opacity-50"
      >
        Mark {listing.status === 'available' ? 'Rented' : 'Available'}
      </button>
      <button
        onClick={handleDelete}
        disabled={pending}
        className="text-xs font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
