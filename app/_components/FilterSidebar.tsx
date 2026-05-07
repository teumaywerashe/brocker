'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';

export default function FilterSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const get = (key: string) => searchParams.get(key) ?? '';

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page');
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const clearAll = () => {
    router.push(pathname);
  };

  const hasFilters = ['keyword', 'location', 'priceMin', 'priceMax', 'size', 'status', 'sortBy'].some(k => get(k));

  const content = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Filters</h2>
        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-blue-600 hover:underline">
            Clear all
          </button>
        )}
      </div>

      {/* Keyword */}
      <div>
        <label className="label">Keyword</label>
        <input
          type="text"
          placeholder="Search listings…"
          defaultValue={get('keyword')}
          onChange={e => update('keyword', e.target.value)}
          className="input"
        />
      </div>

      {/* Location — default hint is Addis Ababa */}
      <div>
        <label className="label">Location</label>
        <input
          type="text"
          placeholder="e.g. Addis Ababa, Bole…"
          defaultValue={get('location')}
          onChange={e => update('location', e.target.value)}
          className="input"
        />
      </div>

      {/* Price range */}
      <div>
        <label className="label">Price range ($/mo)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={get('priceMin')}
            onChange={e => update('priceMin', e.target.value)}
            className="input"
            min={0}
          />
          <input
            type="number"
            placeholder="Max"
            defaultValue={get('priceMax')}
            onChange={e => update('priceMax', e.target.value)}
            className="input"
            min={0}
          />
        </div>
      </div>

      {/* Size */}
      <div>
        <label className="label">Size (m²)</label>
        <input
          type="number"
          placeholder="Exact size"
          defaultValue={get('size')}
          onChange={e => update('size', e.target.value)}
          className="input"
          min={0}
        />
      </div>

      {/* Status */}
      <div>
        <label className="label">Availability</label>
        <div className="flex flex-col gap-2 mt-1">
          {[
            { value: '', label: 'All' },
            { value: 'available', label: 'Available' },
            { value: 'rented', label: 'Rented' },
          ].map(opt => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="status"
                value={opt.value}
                checked={get('status') === opt.value}
                onChange={() => update('status', opt.value)}
                className="accent-blue-600"
              />
              <span className="text-sm text-gray-700">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="label">Sort by</label>
        <select
          value={get('sortBy')}
          onChange={e => update('sortBy', e.target.value)}
          className="input"
        >
          <option value="">Newest first</option>
          <option value="price">Price (low → high)</option>
          <option value="newest">Newest first</option>
        </select>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setOpen(o => !o)}
          className="btn-secondary w-full flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M7 8h10M11 12h4" />
          </svg>
          {open ? 'Hide filters' : 'Show filters'}
          {hasFilters && (
            <span className="ml-1 bg-blue-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              ·
            </span>
          )}
        </button>
        {open && (
          <div className="mt-3 bg-white rounded-xl border border-gray-200 p-4">
            {content}
          </div>
        )}
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-20">
          {content}
        </div>
      </aside>
    </>
  );
}
