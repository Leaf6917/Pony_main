'use client';
// TODO: 請求履歴画面
// 表示予定: 月別集計テーブル（請求額・分配額・差額・回収率）
//           行クリックでクラブ別明細展開・クラブフィルター

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function BillingPage() {
  const router = useRouter();
  useEffect(() => {
    if (!getStoredUser()) router.push('/');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">請求履歴</h1>
      <p className="text-slate-500 text-sm">（実装予定）月別・クラブ別の請求・分配履歴を表示します</p>
    </div>
  );
}
