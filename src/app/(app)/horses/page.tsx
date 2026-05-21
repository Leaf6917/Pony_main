'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getStoredUser, calcAge, formatRate } from '@/lib/auth';
import { api } from '@/lib/api';

interface Horse {
  id: number;
  name: string;
  birth_date: string;
  sex: string;
  coat_color: string;
  father: string;
  stable: string;
  club: string;
  club_class: string;
  is_active: boolean;
  image_url: string | null;
  recovery_rate: number;
  total_billing: number;
  total_distribution: number;
}

function HorseCard({ horse }: { horse: Horse }) {
  const router = useRouter();
  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => router.push(`/horses/${horse.id}`)}
    >
      {/* 画像 or プレースホルダー */}
      <div className="h-36 bg-gradient-to-br from-sky-50 to-slate-100 flex items-center justify-center">
        {horse.image_url ? (
          <img src={horse.image_url} alt={horse.name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-5xl opacity-30">🐴</span>
        )}
      </div>

      <div className="p-4">
        {/* ステータスバッジ */}
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-bold text-slate-800 text-base leading-tight">{horse.name}</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ml-2 ${
            horse.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
          }`}>
            {horse.is_active ? '現役' : '引退'}
          </span>
        </div>

        <p className="text-xs text-slate-500 mb-2">
          {calcAge(horse.birth_date)} {horse.sex}　{horse.coat_color}
        </p>

        <div className="text-xs text-slate-500 space-y-0.5">
          <p>父: <span className="text-slate-700">{horse.father || '-'}</span></p>
          <p>厩舎: <span className="text-slate-700">{horse.stable || '-'}</span></p>
          <p>クラブ: <span className="text-slate-700">{horse.club || '-'}</span></p>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
          <span className="text-xs text-slate-400">{horse.club_class || '-'}</span>
          <span className={`text-sm font-bold ${horse.recovery_rate >= 100 ? 'text-emerald-600' : 'text-slate-600'}`}>
            回収 {formatRate(horse.recovery_rate)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function HorsesPage() {
  const router = useRouter();
  const [horses, setHorses] = useState<Horse[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'retired'>('all');
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    setIsAdmin(u.is_admin);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getHorses().then((d: any) => setHorses(d)).catch(console.error).finally(() => setLoading(false));
  }, [router]);

  const filtered = horses.filter(h =>
    filter === 'all' ? true : filter === 'active' ? h.is_active : !h.is_active
  );

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">出資馬一覧</h1>
        {isAdmin && (
          <Link
            href="/admin/horses/new"
            className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <span>＋</span> 馬を登録
          </Link>
        )}
      </div>

      {/* フィルター */}
      <div className="flex gap-2 mb-5">
        {(['all', 'active', 'retired'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-sky-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
            }`}
          >
            {f === 'all' ? `すべて (${horses.length})` : f === 'active' ? `現役 (${horses.filter(h => h.is_active).length})` : `引退 (${horses.filter(h => !h.is_active).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-400">読み込み中...</p>
      ) : filtered.length === 0 ? (
        <p className="text-slate-400">該当する馬がいません</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(h => <HorseCard key={h.id} horse={h} />)}
        </div>
      )}
    </div>
  );
}
