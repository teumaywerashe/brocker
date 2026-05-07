'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback } from 'react';

export default function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page'); // reset pagination on filter change
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const get = (key: string) => searchParams.get(key) ?? '';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <input
        type="text"
        placeholder="Keyword…"
        defaultValue={get('keyword')}
        onChange={e => update('keyword', e.target.value)}
        className="input col-span-2 sm:col-span-1"
      />
      <input
        type="text"
        placeholder="Location…"
        defaultValue={get('location')}
        onChange={e => update('location', e.target.value)}
        className="input"
      />
      <input
        type="number"
        placeholder="Min price"
        defaultValue={get('priceMin')}
        onChange={e => update('priceMin', e.target.value)}
        className="input"
        min={0}
      />
      <input
        type="number"
        placeholder="Max price"
        defaultValue={get('priceMax')}
        onChange={e => update('priceMax', e.target.value)}
        className="input"
        min={0}
      />
      <input
        type="number"
        placeholder="Size (m²)"
        defaultValue={get('size')}
        onChange={e => update('size', e.target.value)}
        className="input"
        min={0}
      />
      <select
        defaultValue={get('status')}
        onChange={e => update('status', e.target.value)}
        className="input"
      >
        <option value="">All statuses</option>
        <option value="available">Available</option>
        <option value="rented">Rented</option>
      </select>
      <select
        defaultValue={get('sortBy')}
        onChange={e => update('sortBy', e.target.value)}
        className="input"
      >
        <option value="">Newest first</option>
        <option value="price">Price (low→high)</option>
        <option value="newest">Newest first</option>
      </select>
    </div>
  );
}
