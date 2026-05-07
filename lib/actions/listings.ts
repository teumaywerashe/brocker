'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/session';

export type ListingState = { errors?: Record<string, string[]>; message?: string } | undefined;

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

async function requireOwnerToken(): Promise<string> {
  const session = await getSession();
  if (!session || session.role !== 'owner') redirect('/login');
  return session.token;
}

/** Send FormData directly to the backend (multipart — lets multer handle files) */
async function sendFormData(
  path: string,
  method: string,
  formData: FormData,
  token: string
): Promise<{ ok: boolean; status: number; data: unknown }> {
  // Build a new FormData with only the fields the backend expects,
  // forwarding File objects as-is so multer receives them.
  const fd = new FormData();

  const textFields = ['title', 'description', 'price', 'locationName', 'mapUrl', 'size'];
  for (const key of textFields) {
    const val = formData.get(key);
    if (val !== null) fd.append(key, val as string);
  }

  // Forward all image files
  const files = formData.getAll('images');
  for (const file of files) {
    if (file instanceof File && file.size > 0) {
      fd.append('images', file);
    }
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });

  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function createListingAction(state: ListingState, formData: FormData): Promise<ListingState> {
  const token = await requireOwnerToken();

  const { ok, data } = await sendFormData('/api/houses', 'POST', formData, token);
  if (!ok) {
    const e = data as { error?: string; field?: string };
    if (e.field) return { errors: { [e.field]: [e.error ?? 'Invalid value'] } };
    return { message: e.error ?? 'Failed to create listing' };
  }

  revalidatePath('/');
  revalidatePath('/dashboard');
  redirect(`/listings/${(data as { _id: string })._id}`);
}

export async function updateListingAction(id: string, state: ListingState, formData: FormData): Promise<ListingState> {
  const token = await requireOwnerToken();

  const { ok, data } = await sendFormData(`/api/houses/${id}`, 'PUT', formData, token);
  if (!ok) {
    const e = data as { error?: string; field?: string };
    if (e.field) return { errors: { [e.field]: [e.error ?? 'Invalid value'] } };
    return { message: e.error ?? 'Failed to update listing' };
  }

  revalidatePath('/');
  revalidatePath('/dashboard');
  revalidatePath(`/listings/${id}`);
  redirect(`/listings/${id}`);
}

export async function deleteListingAction(id: string): Promise<void> {
  const token = await requireOwnerToken();
  await fetch(`${API_URL}/api/houses/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  revalidatePath('/');
  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function updateStatusAction(id: string, status: 'available' | 'rented'): Promise<void> {
  const token = await requireOwnerToken();
  await fetch(`${API_URL}/api/houses/${id}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  revalidatePath('/dashboard');
  revalidatePath(`/listings/${id}`);
}
