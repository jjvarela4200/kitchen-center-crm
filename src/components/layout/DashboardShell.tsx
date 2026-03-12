'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LayoutDashboard, Users, FileText, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DashboardSidebar } from './DashboardSidebar';

const NAV = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Leads', href: '/leads', icon: Users },
  { label: 'Quotes', href: '/quotes', icon: FileText },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar — desktop only */}
      <DashboardSidebar />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Mobile topbar + dropdown */}
        <div className="lg:hidden flex-shrink-0">
          <div className="flex items-center gap-3 px-4 h-14 bg-gray-900 border-b border-gray-700/50">
            <button
              onClick={() => setOpen((v) => !v)}
              className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">KC</span>
              </div>
              <span className="text-sm font-semibold text-white">Kitchen Center</span>
            </div>
          </div>

          {open && (
            <div className="bg-gray-900 border-b border-gray-700/50 px-3 pb-3 space-y-1">
              {NAV.map(({ label, href, icon: Icon }) => {
                const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                      active ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    )}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </Link>
                );
              })}
              <a
                href="/intake"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
              >
                <ExternalLink className="w-4 h-4 flex-shrink-0" />
                Intake Form
              </a>
            </div>
          )}
        </div>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
