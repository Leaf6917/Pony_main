'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getStoredUser, calcAge, formatMoney, formatRate } from '@/lib/auth';
import { api } from '@/lib/api';

interface RaceResult {
  id: number;
  race_date: string;
  race_name: string;
  venue: string;
  distance: number;
  track_type: string;
  track_condition: string;
  field_size: number;
  finish_position: number;
  prize_money: number;
  jockey: string;
  horse_weight: number;
  time: string;
  odds: number;
  popularity: number;
  race_class: string;
}

interface BillingRecord {
  id: number;
  year_month: string;
  club: string;
  billing_amount: number;
  distribution_amount: number;
  notes: string;
}

interface RaceSchedule {
  id: number;
  race_date: string;
  race_name: string;
  venue: string;
  notes: string;
}

interface RecentUpdate {
  id: number;
  update_date: string;
  title: string;
  content: string;
  source_url: string;
}

interface HorseDetail {
  id: number;
  name: string;
  birth_date: string;
  sex: string;
  coat_color: string;
  father: string;
  mother: string;
  stable: string;
  breeder: string;
  club: string;
  club_class: string;
  total_offering: number;
  unit_price: number;
  netkeiba_id: string;
  club_hp_url: string;
  catalog_pdf_url: string;
  notes: string;
  is_active: boolean;
  image_url: string;
  units: number;
  total_billing: number;
  total_distribution: number;
  recovery_rate: number;
  total_prize: number;
  race_results: RaceResult[];
  billing_records: BillingRecord[];
  race_schedules: RaceSchedule[];
  recent_updates: RecentUpdate[];
}

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="flex py-1.5 border-b border-slate-50">
      <dt className="w-28 text-xs text-slate-400 shrink-0 pt-0.5">{label}</dt>
      <dd className="text-sm text-slate-700">{value || '-'}</dd>
    </div>
  );
}

function PositionBadge({ pos }: { pos: number }) {
  const cls =
    pos === 1 ? 'bg-amber-100 text-amber-700' :
    pos === 2 ? 'bg-slate-100 text-slate-600' :
    pos === 3 ? 'bg-orange-100 text-orange-700' :
    'bg-slate-50 text-slate-500';
  return <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${cls}`}>{pos}</span>;
}

export default function HorseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);

  const [horse, setHorse] = useState<HorseDetail | null>(null);
  const [tab, setTab] = useState<'results' | 'billing' | 'schedule' | 'updates'>('results');
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    setIsAdmin(u.is_admin);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getHorse(id).then((d: any) => setHorse(d)).catch(() => router.push('/horses')).finally(() => setLoading(false));
  }, [id, router]);

  if (loading) return <div className="p-8 text-slate-400">読み込み中...</div>;
  if (!horse) return null;

  const TABS = [
    { key: 'results', label: `全戦績 (${horse.race_results.length})` },
    { key: 'billing', label: `請求履歴 (${horse.billing_records.length})` },
    { key: 'schedule', label: `出走予定 (${horse.race_schedules.length})` },
    { key: 'updates', label: `近況 (${horse.recent_updates.length})` },
  ] as const;

  return (
    <div className="p-6 max-w-5xl space-y-5">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600 text-sm">← 戻る</button>
          <h1 className="text-2xl font-bold text-slate-800">{horse.name}</h1>
          <span className={`text-xs px-2 py-0.5 rounded-full ${horse.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
            {horse.is_active ? '現役' : '引退'}
          </span>
        </div>
        {isAdmin && (
          <Link
            href={`/admin/horses/${horse.id}/edit`}
            className="px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition-colors"
          >
            編集
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 馬プロフィール */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <div className="flex gap-4">
            <div className="w-32 h-32 shrink-0 bg-gradient-to-br from-sky-50 to-slate-100 rounded-xl flex items-center justify-center">
              {horse.image_url
                ? <img src={horse.image_url} alt={horse.name} className="w-full h-full object-cover rounded-xl" />
                : <span className="text-5xl opacity-30">🐴</span>}
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-sm mb-2">{calcAge(horse.birth_date)} {horse.sex}　{horse.coat_color}</p>
              <dl>
                <InfoRow label="父" value={horse.father} />
                <InfoRow label="母" value={horse.mother} />
                <InfoRow label="厩舎" value={horse.stable} />
                <InfoRow label="生産" value={horse.breeder} />
                <InfoRow label="クラブ" value={horse.club} />
                <InfoRow label="クラス" value={horse.club_class} />
              </dl>
            </div>
          </div>

          {horse.notes && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600 whitespace-pre-wrap">
              {horse.notes}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {horse.netkeiba_id && (
              <a href={`https://db.netkeiba.com/horse/${horse.netkeiba_id}/`} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1 border border-sky-200 text-sky-600 rounded-full hover:bg-sky-50">
                netkeiba
              </a>
            )}
            {horse.club_hp_url && (
              <a href={horse.club_hp_url} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1 border border-sky-200 text-sky-600 rounded-full hover:bg-sky-50">
                クラブHP
              </a>
            )}
            {horse.catalog_pdf_url && (
              <a href={horse.catalog_pdf_url} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1 border border-sky-200 text-sky-600 rounded-full hover:bg-sky-50">
                カタログ
              </a>
            )}
          </div>
        </div>

        {/* 収支サマリー */}
        <div className="space-y-3">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">出資情報</h2>
            <dl className="space-y-2">
              <div className="flex justify-between text-sm">
                <dt className="text-slate-500">出資口数</dt>
                <dd className="font-medium text-slate-700">{horse.units}口</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-slate-500">募集総額</dt>
                <dd className="font-medium text-slate-700">{horse.total_offering ? `${horse.total_offering}万円` : '-'}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-slate-500">一口価格</dt>
                <dd className="font-medium text-slate-700">{horse.unit_price ? `${horse.unit_price}万円` : '-'}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">収支サマリー</h2>
            <dl className="space-y-2">
              <div className="flex justify-between text-sm">
                <dt className="text-slate-500">累計請求</dt>
                <dd className="font-medium text-slate-700">{formatMoney(horse.total_billing)}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-slate-500">累計分配</dt>
                <dd className="font-medium text-slate-700">{formatMoney(horse.total_distribution)}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-slate-500">総獲得賞金</dt>
                <dd className="font-medium text-slate-700">{formatMoney(horse.total_prize)}</dd>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-100">
                <dt className="text-slate-500">回収率</dt>
                <dd className={`font-bold text-base ${horse.recovery_rate >= 100 ? 'text-emerald-600' : 'text-slate-700'}`}>
                  {formatRate(horse.recovery_rate)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* タブ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-5 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                tab === t.key
                  ? 'border-b-2 border-sky-500 text-sky-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* 全戦績 */}
          {tab === 'results' && (
            horse.race_results.length === 0 ? (
              <p className="text-slate-400 text-sm">戦績データなし</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 border-b border-slate-100">
                      {['日付', 'レース', '場所', '距離', '着/頭', '賞金', '騎手', 'タイム', 'オッズ'].map(h => (
                        <th key={h} className="pb-2 text-left font-medium pr-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {horse.race_results.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">{r.race_date}</td>
                        <td className="py-2 pr-3 text-slate-700 whitespace-nowrap">{r.race_name}</td>
                        <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">{r.venue}</td>
                        <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">{r.distance}m{r.track_type}</td>
                        <td className="py-2 pr-3 whitespace-nowrap">
                          <PositionBadge pos={r.finish_position} />
                          <span className="text-xs text-slate-400 ml-1">/{r.field_size}</span>
                        </td>
                        <td className="py-2 pr-3 text-slate-600 whitespace-nowrap">{formatMoney(r.prize_money)}</td>
                        <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">{r.jockey}</td>
                        <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">{r.time}</td>
                        <td className="py-2 text-slate-500 whitespace-nowrap">{r.odds && `${r.odds}倍(${r.popularity}番人気)`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* 請求履歴 */}
          {tab === 'billing' && (
            horse.billing_records.length === 0 ? (
              <p className="text-slate-400 text-sm">請求データなし</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 border-b border-slate-100">
                      {['年月', 'クラブ', '請求額', '分配額', '差引', '備考'].map(h => (
                        <th key={h} className="pb-2 text-left font-medium pr-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {horse.billing_records.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="py-2 pr-3 text-slate-700">{b.year_month}</td>
                        <td className="py-2 pr-3 text-slate-500">{b.club}</td>
                        <td className="py-2 pr-3 text-slate-600">{formatMoney(b.billing_amount)}</td>
                        <td className="py-2 pr-3 text-emerald-600">{formatMoney(b.distribution_amount)}</td>
                        <td className={`py-2 pr-3 font-medium ${b.distribution_amount - b.billing_amount >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                          {formatMoney(b.distribution_amount - b.billing_amount)}
                        </td>
                        <td className="py-2 text-slate-400 text-xs">{b.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* 出走予定 */}
          {tab === 'schedule' && (
            horse.race_schedules.length === 0 ? (
              <p className="text-slate-400 text-sm">出走予定なし</p>
            ) : (
              <div className="space-y-2">
                {horse.race_schedules.map(s => (
                  <div key={s.id} className="flex items-center gap-4 p-3 rounded-lg bg-sky-50 border border-sky-100">
                    <div className="text-sky-600 font-bold text-sm w-24 shrink-0">{s.race_date}</div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{s.race_name}</p>
                      <p className="text-xs text-slate-500">{s.venue}</p>
                    </div>
                    {s.notes && <p className="text-xs text-slate-400 ml-auto">{s.notes}</p>}
                  </div>
                ))}
              </div>
            )
          )}

          {/* 近況情報 */}
          {tab === 'updates' && (
            horse.recent_updates.length === 0 ? (
              <p className="text-slate-400 text-sm">近況情報なし</p>
            ) : (
              <div className="space-y-4">
                {horse.recent_updates.map(u => (
                  <div key={u.id} className="border-l-2 border-sky-200 pl-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-slate-400">{u.update_date}</span>
                      <span className="font-medium text-sm text-slate-700">{u.title}</span>
                    </div>
                    <p className="text-sm text-slate-600 whitespace-pre-wrap">{u.content}</p>
                    {u.source_url && (
                      <a href={u.source_url} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-sky-500 hover:underline mt-1 inline-block">
                        ソースを見る
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
