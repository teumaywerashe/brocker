import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import Nav from './_components/Nav';
import { getSession } from '@/lib/session';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

export const metadata: Metadata = {
  title: 'RentBroker — Find your next home',
  description: 'Browse, list, and rent houses with ease.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-gray-50 font-sans antialiased">
        <Nav isLoggedIn={!!session} role={session?.role} />
        <main className="flex-1">{children}</main>
        <footer className="text-center text-xs text-gray-400 py-6 border-t border-gray-100">
          © {new Date().getFullYear()} RentBroker
        </footer>
      </body>
    </html>
  );
}
