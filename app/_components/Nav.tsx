'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTransition } from 'react';
import { logoutAction } from '@/lib/actions/auth';

interface NavProps {
  role?: 'owner' | 'renter';
  isLoggedIn: boolean;
}

export default function Nav({ role, isLoggedIn }: NavProps) {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const linkClass = (href: string) =>
    `text-sm font-medium transition-colors hover:text-blue-600 ${
      pathname === href ? 'text-blue-600' : 'text-gray-700'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="text-lg font-bold text-blue-700 shrink-0">
          RentBroker
        </Link>

        <div className="flex items-center gap-5 flex-wrap">
          <Link href="/" className={linkClass('/')}>Browse</Link>

          {isLoggedIn && role === 'owner' && (
            <>
              <Link href="/listings/new" className={linkClass('/listings/new')}>Add Listing</Link>
              <Link href="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
            </>
          )}

          {isLoggedIn ? (
            <>
              <Link href="/profile" className={linkClass('/profile')}>Profile</Link>
              <button
                disabled={pending}
                onClick={() => startTransition(() => { void logoutAction(); })}
                className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
              >
                {pending ? 'Logging out…' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={linkClass('/login')}>Login</Link>
              <Link
                href="/register"
                className="text-sm font-medium bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
