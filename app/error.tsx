'use client';

import { useEffect } from 'react';

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <svg className="w-14 h-14 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
      <p className="text-lg font-semibold text-gray-800">Something went wrong</p>
      <p className="text-sm text-gray-500 max-w-sm">
        {error.message?.includes('fetch') || error.message?.includes('ECONNREFUSED')
          ? 'Could not reach the backend. Make sure the API server is running on port 5000.'
          : error.message || 'An unexpected error occurred.'}
      </p>
      <button onClick={unstable_retry} className="btn-primary mt-2">
        Try again
      </button>
    </div>
  );
}
