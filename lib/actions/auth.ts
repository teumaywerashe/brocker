'use server';

import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { createSession, deleteSession } from '@/lib/session';

interface AuthResponse { token: string }

function parseJwt(token: string): { id: string; role: 'owner' | 'renter' } {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const json = Buffer.from(base64, 'base64').toString('utf8');
  return JSON.parse(json) as { id: string; role: 'owner' | 'renter' };
}

export type AuthState = { errors?: Record<string, string[]>; message?: string } | undefined;

export async function loginAction(state: AuthState, formData: FormData): Promise<AuthState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email) return { errors: { email: ['Email is required'] } };
  if (!password) return { errors: { password: ['Password is required'] } };

  try {
    const { token } = await apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    const { id, role } = parseJwt(token);
    await createSession({ token, userId: id, role });
  } catch (err: unknown) {
    const e = err as { status?: number };
    if (e.status === 401) return { message: 'Invalid email or password' };
    return { message: 'Something went wrong. Please try again.' };
  }
  redirect('/');
}

export async function registerAction(state: AuthState, formData: FormData): Promise<AuthState> {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const role = formData.get('role') as string;

  const errors: Record<string, string[]> = {};
  if (!name) errors['name'] = ['Name is required'];
  if (!email) errors['email'] = ['Email is required'];
  if (!password || password.length < 6) errors['password'] = ['Password must be at least 6 characters'];
  if (!role) errors['role'] = ['Role is required'];
  if (Object.keys(errors).length) return { errors };

  try {
    const { token } = await apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: { name, email, password, role },
    });
    const { id, role: r } = parseJwt(token);
    await createSession({ token, userId: id, role: r });
  } catch (err: unknown) {
    const e = err as { status?: number };
    if (e.status === 409) return { errors: { email: ['Email already registered'] } };
    return { message: 'Something went wrong. Please try again.' };
  }
  redirect('/');
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect('/login');
}
