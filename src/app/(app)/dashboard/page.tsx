'use client';
// TODO: ダッシュボード画面
// 表示予定: 現役馬数・引退馬数・累計請求/分配・回収率・クラブ別棒グラフ・馬別回収率ランキング

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function DashboardPage() {
  const router = useRouter();
  useEffect(() => {
    if (!getStoredUser()) router.push('/');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">ダッシュボード</h1>
      <p className="text-slate-500 text-sm">（実装予定）収支サマリー・グラフ・ランキングを表示します</p>
    </div>
  );
}
