'use client';

import { useActionState, useState, useRef } from 'react';
import type { Listing } from '@/lib/types';

export type ListingFormState = { errors?: Record<string, string[]>; message?: string } | undefined;
type ServerAction = (state: ListingFormState, formData: FormData) => Promise<ListingFormState>;

interface ListingFormProps {
  action: ServerAction;
  listing?: Listing;
  submitLabel?: string;
}

export default function ListingForm({ action, listing, submitLabel = 'Save listing' }: ListingFormProps) {
  const [state, formAction, pending] = useActionState<ListingFormState, FormData>(action, undefined);
  const [previews, setPreviews] = useState<string[]>(listing?.images ?? []);
  const fileRef = useRef<HTMLInputElement>(null);

  const err = (field: string) => state?.errors?.[field]?.[0];

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const urls = files.map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...urls]);
  }

  function removePreview(index: number) {
    setPreviews(prev => prev.filter((_, i) => i !== index));
    // Also clear the file input so the removed file isn't re-added
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <form action={formAction} className="space-y-5" encType="multipart/form-data">
      {/* Title */}
      <div>
        <label className="label" htmlFor="title">Title</label>
        <input id="title" name="title" className="input" defaultValue={listing?.title} placeholder="e.g. Spacious 2BR in Bole" />
        {err('title') && <p className="field-error">{err('title')}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={4} className="input resize-none" defaultValue={listing?.description} placeholder="Describe the property…" />
        {err('description') && <p className="field-error">{err('description')}</p>}
      </div>

      {/* Price + Size */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="price">Price ($/mo)</label>
          <input id="price" name="price" type="number" min={0} className="input" defaultValue={listing?.price} />
          {err('price') && <p className="field-error">{err('price')}</p>}
        </div>
        <div>
          <label className="label" htmlFor="size">Size (m²)</label>
          <input id="size" name="size" type="number" min={0} className="input" defaultValue={listing?.size} />
          {err('size') && <p className="field-error">{err('size')}</p>}
        </div>
      </div>

      {/* Location name */}
      <div>
        <label className="label" htmlFor="locationName">Location name</label>
        <input id="locationName" name="locationName" className="input" defaultValue={listing?.locationName} placeholder="e.g. Bole, Addis Ababa" />
        {err('locationName') && <p className="field-error">{err('locationName')}</p>}
      </div>

      {/* Map URL — replaces lat/lng inputs */}
      <div>
        <label className="label" htmlFor="mapUrl">Google Maps location link</label>
        <input
          id="mapUrl"
          name="mapUrl"
          className="input"
          placeholder="Paste a Google Maps link or lat,lng — e.g. 9.0054,38.7636"
          defaultValue={
            listing
              ? `${listing.latitude},${listing.longitude}`
              : ''
          }
        />
        <p className="mt-1 text-xs text-gray-400">
          Open Google Maps → right-click your location → copy the link or coordinates
        </p>
        {err('mapUrl') && <p className="field-error">{err('mapUrl')}</p>}
      </div>

      {/* Image upload */}
      <div>
        <label className="label">Photos</label>

        {/* Existing / preview grid */}
        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mb-3">
            {previews.map((src, i) => (
              <div key={i} className="relative group">
                <img src={src} alt={`preview ${i + 1}`} className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                <button
                  type="button"
                  onClick={() => removePreview(i)}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Drop zone / file picker */}
        <label
          htmlFor="images"
          className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
        >
          <svg className="w-7 h-7 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-sm text-gray-500">Click to upload photos</span>
          <span className="text-xs text-gray-400 mt-0.5">JPG, PNG, WEBP — up to 10 MB each</span>
          <input
            ref={fileRef}
            id="images"
            name="images"
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={handleFiles}
          />
        </label>
        {err('images') && <p className="field-error">{err('images')}</p>}
      </div>

      {state?.message && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
