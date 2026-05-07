'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { registerAction } from '@/lib/actions/auth';

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-200 p-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Create an account</h1>
          <p className="text-sm text-gray-500 mt-1">Join as an owner or renter</p>
        </div>

        <form action={action} className="space-y-4">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" autoComplete="name" className="input" placeholder="Jane Doe" />
            {state?.errors?.name && <p className="field-error">{state.errors.name[0]}</p>}
          </div>

          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" className="input" placeholder="you@example.com" />
            {state?.errors?.email && <p className="field-error">{state.errors.email[0]}</p>}
          </div>

          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="new-password" className="input" placeholder="Min. 6 characters" />
            {state?.errors?.password && <p className="field-error">{state.errors.password[0]}</p>}
          </div>

          <div>
            <label className="label" htmlFor="role">I am a…</label>
            <select id="role" name="role" className="input">
              <option value="">Select role</option>
              <option value="renter">Renter — looking for a place</option>
              <option value="owner">Owner — listing my property</option>
            </select>
            {state?.errors?.role && <p className="field-error">{state.errors.role[0]}</p>}
          </div>

          {state?.message && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {state.message}
            </p>
          )}

          <button type="submit" disabled={pending} className="btn-primary w-full">
            {pending ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-center text-gray-500">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
