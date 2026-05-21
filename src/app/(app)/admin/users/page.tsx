'use client';
// TODO: ユーザー管理画面（Admin専用）
// 表示予定: ユーザー一覧・新規追加フォーム・馬との紐付け設定

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function AdminUsersPage() {
  const router = useRouter();
  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    if (!u.is_admin) router.push('/dashboard');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">ユーザー管理</h1>
      <p className="text-slate-500 text-sm">（実装予定）ユーザーの追加・削除・馬との紐付けを管理します</p>
    </div>
  );
}
