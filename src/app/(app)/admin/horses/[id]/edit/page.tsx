'use client';
// TODO: 馬編集画面（Admin専用）
// 表示予定: 既存馬情報の編集フォーム

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function EditHorsePage() {
  const router = useRouter();
  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    if (!u.is_admin) router.push('/dashboard');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">馬を編集</h1>
      <p className="text-slate-500 text-sm">（実装予定）馬情報の編集フォームです</p>
    </div>
  );
}
