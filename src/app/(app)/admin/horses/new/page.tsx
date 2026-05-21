'use client';
// TODO: 馬登録画面（Admin専用）
// 表示予定: 馬情報入力フォーム（基本情報・出資情報・外部リンク・備考）

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function NewHorsePage() {
  const router = useRouter();
  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    if (!u.is_admin) router.push('/dashboard');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">馬を登録</h1>
      <p className="text-slate-500 text-sm">（実装予定）新規馬情報の登録フォームです</p>
    </div>
  );
}
