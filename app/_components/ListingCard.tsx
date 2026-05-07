import Link from 'next/link';
import type { Listing } from '@/lib/types';

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group block bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
    >
      {listing.images[0] ? (
        <img
          src={listing.images[0]}
          alt={listing.title}
          className="w-full h-48 object-cover"
        />
      ) : (
        <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
          No image
        </div>
      )}
      <div className="p-4 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-700 line-clamp-1">
            {listing.title}
          </h3>
          {listing.status === 'rented' && (
            <span className="shrink-0 text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
              Rented
            </span>
          )}
          {listing.status === 'available' && (
            <span className="shrink-0 text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
              Available
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500">{listing.locationName}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="font-bold text-blue-700">${listing.price.toLocaleString()}/mo</span>
          <span className="text-xs text-gray-400">{listing.size} m²</span>
        </div>
      </div>
    </Link>
  );
}
