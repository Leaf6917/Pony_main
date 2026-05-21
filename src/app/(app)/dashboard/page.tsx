'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser, formatMoney, formatRate } from '@/lib/auth';
import { api } from '@/lib/api';

interface DashboardData {
  active_horses: number;
  retired_horses: number;
  total_billing: number;
  total_distribution: number;
  recovery_rate: number;
  schedule_count: number;
  recent_results: RecentResult[];
  club_summary: ClubSummary[];
  horse_stats: HorseStat[];
}

interface RecentResult {
  horse_name: string;
  race_date: string;
  race_name: string;
  venue: string;
  finish_position: number;
  prize_money: number;
  jockey: string;
  distance: number;
  track_type: string;
}

interface ClubSummary {
  club: string;
  billing: number;
  distribution: number;
  recovery: number;
}

interface HorseStat {
  id: number;
  name: string;
  club: string;
  is_active: boolean;
  total_billing: number;
  total_distribution: number;
  recovery_rate: number;
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function PositionBadge({ pos }: { pos: number }) {
  const cls =
    pos === 1 ? 'bg-amber-100 text-amber-700' :
    pos === 2 ? 'bg-slate-100 text-slate-600' :
    pos === 3 ? 'bg-orange-100 text-orange-700' :
    'bg-slate-50 text-slate-500';
  return (
    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${cls}`}>
      {pos}
    </span>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getStoredUser()) { router.push('/'); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getDashboard().then((d: any) => setData(d)).catch(console.error).finally(() => setLoading(false));
  }, [router]);

  if (loading) return <div className="p-8 text-slate-400">読み込み中...</div>;
  if (!data) return <div className="p-8 text-red-500">データの取得に失敗しました</div>;

  const maxClubBilling = Math.max(...data.club_summary.map(c => c.billing), 1);

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      <h1 className="text-2xl font-bold text-slate-800">ダッシュボード</h1>

      {/* KPI カード */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard label="現役馬" value={`${data.active_horses}頭`} />
        <KpiCard label="引退馬" value={`${data.retired_horses}頭`} />
        <KpiCard label="累計請求" value={formatMoney(data.total_billing)} />
        <KpiCard label="累計分配" value={formatMoney(data.total_distribution)} />
        <KpiCard
          label="回収率"
          value={formatRate(data.recovery_rate)}
          sub={data.recovery_rate >= 100 ? '黒字' : '赤字'}
        />
        <KpiCard label="出走予定" value={`${data.schedule_count}件`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* クラブ別収支 */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">クラブ別収支</h2>
          {data.club_summary.length === 0 ? (
            <p className="text-slate-400 text-sm">データなし</p>
          ) : (
            <div className="space-y-3">
              {data.club_summary.map(c => (
                <div key={c.club}>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span className="font-medium">{c.club}</span>
                    <span className="text-slate-400">回収率 {c.recovery}%</span>
                  </div>
                  <div className="relative h-5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="absolute left-0 top-0 h-full bg-sky-500 rounded-full transition-all"
                      style={{ width: `${(c.billing / maxClubBilling) * 100}%` }}
                    />
                    <div
                      className="absolute left-0 top-0 h-full bg-emerald-400 rounded-full transition-all"
                      style={{ width: `${(c.distribution / maxClubBilling) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 mt-0.5">
                    <span>請求 {formatMoney(c.billing)}</span>
                    <span>分配 {formatMoney(c.distribution)}</span>
                  </div>
                </div>
              ))}
              <div className="flex gap-4 pt-1 text-xs text-slate-400">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-sky-500 inline-block" />請求</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />分配</span>
              </div>
            </div>
          )}
        </div>

        {/* 馬別回収率ランキング */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">馬別回収率ランキング</h2>
          {data.horse_stats.length === 0 ? (
            <p className="text-slate-400 text-sm">データなし</p>
          ) : (
            <div className="space-y-2">
              {data.horse_stats.slice(0, 8).map((h, i) => (
                <div
                  key={h.id}
                  className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => router.push(`/horses/${h.id}`)}
                >
                  <PositionBadge pos={i + 1} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{h.name}</p>
                    <p className="text-xs text-slate-400">{h.club} {h.is_active ? '' : '（引退）'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${h.recovery_rate >= 100 ? 'text-emerald-600' : 'text-slate-600'}`}>
                      {h.recovery_rate}%
                    </p>
                    <p className="text-xs text-slate-400">{formatMoney(h.total_distribution)} / {formatMoney(h.total_billing)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 最近の戦績 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">最近の戦績</h2>
        {data.recent_results.length === 0 ? (
          <p className="text-slate-400 text-sm">データなし</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-400 border-b border-slate-100">
                  <th className="text-left pb-2 font-medium">馬名</th>
                  <th className="text-left pb-2 font-medium">日付</th>
                  <th className="text-left pb-2 font-medium">レース</th>
                  <th className="text-left pb-2 font-medium">場所</th>
                  <th className="text-center pb-2 font-medium">着順</th>
                  <th className="text-right pb-2 font-medium">賞金</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.recent_results.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-2 font-medium text-slate-700">{r.horse_name}</td>
                    <td className="py-2 text-slate-500">{r.race_date}</td>
                    <td className="py-2 text-slate-600">{r.race_name}</td>
                    <td className="py-2 text-slate-500">{r.venue} {r.distance}m{r.track_type}</td>
                    <td className="py-2 text-center">
                      <PositionBadge pos={r.finish_position} />
                    </td>
                    <td className="py-2 text-right text-slate-600">{formatMoney(r.prize_money)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
