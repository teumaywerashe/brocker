import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import type { Listing } from '@/lib/types';
import MapEmbed from '@/app/_components/MapEmbed';
import ContactForm from '@/app/_components/ContactForm';

export default async function ListingDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;

  let listing: Listing;
  try {
    listing = await apiFetch<Listing>(`/api/houses/${id}`);
  } catch (err: unknown) {
    const e = err as { status?: number };
    if (e.status === 404) notFound();
    throw err;
  }
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-gray-900">{listing.title}</h1>
          <span className={`shrink-0 text-sm font-semibold px-3 py-1 rounded-full ${
            listing.status === 'rented'
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}>
            {listing.status === 'rented' ? 'Rented' : 'Available'}
          </span>
        </div>
        <p className="text-gray-500">{listing.locationName}</p>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span className="font-bold text-blue-700 text-lg">${listing.price.toLocaleString()}/mo</span>
          <span>{listing.size} m²</span>
        </div>
      </div>

      {/* Images */}
      {listing.images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {listing.images.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`${listing.title} — photo ${i + 1}`}
              className="w-full h-56 object-cover rounded-xl border border-gray-200"
            />
          ))}
        </div>
      )}

      {/* Description */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-2">About this property</h2>
        <p className="text-gray-700 whitespace-pre-line text-sm leading-relaxed">{listing.description}</p>
      </div>

      {/* Map */}
      <div className="space-y-2">
        <h2 className="font-semibold text-gray-900">Location</h2>
        <MapEmbed latitude={listing.latitude} longitude={listing.longitude} title={listing.title} />
      </div>

      {/* Owner info + contact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listing.owner && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-2">
            <h2 className="font-semibold text-gray-900">Owner</h2>
            <p className="text-sm text-gray-700">{listing.owner.name}</p>
            {listing.owner.phone && (
              <p className="text-sm text-gray-700">
                📞{' '}
                <a href={`tel:${listing.owner.phone}`} className="text-blue-600 hover:underline">
                  {listing.owner.phone}
                </a>
              </p>
            )}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
          <h2 className="font-semibold text-gray-900">Contact owner</h2>
          <ContactForm houseId={listing._id} />
        </div>
      </div>
    </div>
  );
}
