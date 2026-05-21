'use client';
// TODO: 出資馬詳細画面
// 表示予定: 基本情報・写真・出資情報・収支サマリー・最新3走
//           タブ: 全戦績 / 請求履歴 / 出走予定 / 近況情報

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';

export default function HorseDetailPage() {
  const router = useRouter();
  useEffect(() => {
    if (!getStoredUser()) router.push('/');
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">出資馬詳細</h1>
      <p className="text-slate-500 text-sm">（実装予定）馬の詳細情報・戦績・請求履歴などを表示します</p>
    </div>
  );
}
