'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';

const NAV = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/hostels/pending', label: 'Pending' },
  { href: '/hostels', label: 'All Hostels' },
  { href: '/users', label: 'Users' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <aside className="w-64 min-h-screen bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary">StayNest</h1>
        <p className="text-sm text-gray-500 mt-1">Admin Panel</p>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition ${
              pathname === item.href
                ? 'bg-primary text-white'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <p className="text-sm font-medium truncate">{user?.name}</p>
        <button onClick={logout} className="text-xs mt-2 px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-gray-800">
          Logout
        </button>
        <button
          onClick={() => setDark(!dark)}
          className="text-xs ml-2 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          {dark ? 'Light' : 'Dark'}
        </button>
      </div>
    </aside>
  );
}
