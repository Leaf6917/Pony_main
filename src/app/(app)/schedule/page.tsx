'use client';
// TODO: 出走予定画面
// 表示予定: 今後の出走予定カード・過去出走リスト

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function SchedulePage() {
  const router = useRouter();
  useEffect(() => {
    if (!getStoredUser()) router.push('/');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">出走予定</h1>
      <p className="text-slate-500 text-sm">（実装予定）出走予定レースを表示します</p>
    </div>
  );
}
