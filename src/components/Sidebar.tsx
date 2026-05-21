'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getStoredUser, clearUser } from '@/lib/auth';

const NAV = [
  { href: '/dashboard', icon: '📊', label: 'ダッシュボード' },
  { href: '/horses',    icon: '🐴', label: '出資馬一覧' },
  { href: '/billing',   icon: '💴', label: '請求履歴' },
  { href: '/schedule',  icon: '📅', label: '出走予定' },
];

const ADMIN_NAV = [
  { href: '/admin/horses/new', icon: '➕', label: '馬を登録' },
  { href: '/admin/users',      icon: '👥', label: 'ユーザー管理' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [user, setUser] = useState<{ display_name: string; is_admin: boolean } | null>(null);

  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    setUser(u);
  }, [router]);

  const logout = () => { clearUser(); router.push('/'); };

  const active = (href: string) =>
    pathname === href || pathname.startsWith(href + '/');

  const linkCls = (href: string) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
      active(href)
        ? 'bg-sky-600 text-white'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <aside className="w-60 min-h-screen bg-slate-900 text-white flex flex-col shrink-0">
      {/* ヘッダー */}
      <div className="px-5 py-4 border-b border-slate-700">
        <p className="text-sky-400 font-bold text-base">🏇 Pony Manager</p>
        {user && <p className="text-xs text-slate-400 mt-0.5 truncate">{user.display_name}</p>}
      </div>

      {/* ナビ */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(item => (
          <Link key={item.href} href={item.href} className={linkCls(item.href)}>
            <span>{item.icon}</span><span>{item.label}</span>
          </Link>
        ))}

        {user?.is_admin && (
          <>
            <p className="pt-4 pb-1 px-3 text-xs text-slate-500 uppercase tracking-wider font-semibold">
              管理者
            </p>
            {ADMIN_NAV.map(item => (
              <Link key={item.href} href={item.href} className={linkCls(item.href)}>
                <span>{item.icon}</span><span>{item.label}</span>
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* ログアウト */}
      <div className="px-3 py-3 border-t border-slate-700">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <span>🚪</span><span>ログアウト</span>
        </button>
      </div>
    </aside>
  );
}
