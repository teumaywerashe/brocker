import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { apiFetch } from '@/lib/api';
import type { User } from '@/lib/types';

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const user = await apiFetch<User>('/api/auth/me', { token: session.token });

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>
      <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
        {[
          { label: 'Name', value: user.name },
          { label: 'Email', value: user.email },
          { label: 'Role', value: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
          { label: 'Phone', value: user.phone ?? '—' },
          { label: 'Member since', value: new Date(user.createdAt).toLocaleDateString() },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between px-6 py-4">
            <span className="text-sm font-medium text-gray-500">{label}</span>
            <span className="text-sm text-gray-900">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
