'use client';
// TODO: 出資馬一覧画面
// 表示予定: 馬カード（画像・馬名・年齢・性別・父・厩舎・クラブ・回収率）
//           現役/引退フィルター・Admin用「馬を登録」ボタン

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function HorsesPage() {
  const router = useRouter();
  useEffect(() => {
    if (!getStoredUser()) router.push('/');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">出資馬一覧</h1>
      <p className="text-slate-500 text-sm">（実装予定）出資馬をカード形式で一覧表示します</p>
    </div>
  );
}
