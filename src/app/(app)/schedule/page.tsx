'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';
import { api } from '@/lib/api';

interface Schedule {
  id: number;
  horse_id: number;
  horse_name: string;
  race_date: string;
  race_name: string;
  venue: string;
  notes: string;
}

export default function SchedulePage() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getStoredUser()) { router.push('/'); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getSchedules().then((d: any) => setSchedules(d)).catch(console.error).finally(() => setLoading(false));
  }, [router]);

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = schedules.filter(s => s.race_date >= today);
  const past = schedules.filter(s => s.race_date < today);

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">出走予定</h1>

      {loading ? (
        <p className="text-slate-400">読み込み中...</p>
      ) : (
        <>
          {/* 今後の出走予定 */}
          <section>
            <h2 className="text-sm font-semibold text-slate-600 mb-3">今後の出走予定</h2>
            {upcoming.length === 0 ? (
              <p className="text-slate-400 text-sm">出走予定なし</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map(s => (
                  <div
                    key={s.id}
                    className="bg-white rounded-xl shadow-sm border border-sky-100 p-4 flex gap-4 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => router.push(`/horses/${s.horse_id}`)}
                  >
                    <div className="text-center shrink-0 w-14">
                      <p className="text-xs text-slate-400">{s.race_date.slice(0, 7)}</p>
                      <p className="text-xl font-bold text-sky-600">{s.race_date.slice(8)}</p>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800">{s.horse_name}</p>
                      <p className="text-sm text-slate-600 mt-0.5">{s.race_name}</p>
                      <div className="flex gap-3 mt-1 text-xs text-slate-400">
                        <span>📍 {s.venue}</span>
                        {s.notes && <span>{s.notes}</span>}
                      </div>
                    </div>
                    <div className="flex items-center text-sky-400 text-sm">→</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 過去の出走 */}
          {past.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 mb-3">過去の予定</h2>
              <div className="space-y-2">
                {past.slice().reverse().map(s => (
                  <div
                    key={s.id}
                    className="bg-white rounded-lg border border-slate-100 p-3 flex gap-4 cursor-pointer hover:bg-slate-50 transition-colors opacity-70"
                    onClick={() => router.push(`/horses/${s.horse_id}`)}
                  >
                    <div className="text-sm text-slate-400 shrink-0 w-24">{s.race_date}</div>
                    <div>
                      <p className="text-sm font-medium text-slate-600">{s.horse_name}</p>
                      <p className="text-xs text-slate-400">{s.race_name} {s.venue && `・${s.venue}`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
