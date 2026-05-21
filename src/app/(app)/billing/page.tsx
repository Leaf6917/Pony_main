'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser, formatMoney, formatRate } from '@/lib/auth';
import { api } from '@/lib/api';

interface BillingSummaryRow {
  year_month: string;
  club: string;
  billing_amount: number;
  distribution_amount: number;
}

interface MonthGroup {
  year_month: string;
  rows: BillingSummaryRow[];
  total_billing: number;
  total_distribution: number;
  recovery_rate: number;
}

export default function BillingPage() {
  const router = useRouter();
  const [rows, setRows] = useState<BillingSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [clubFilter, setClubFilter] = useState('all');

  useEffect(() => {
    if (!getStoredUser()) { router.push('/'); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getBillingSummary().then((d: any) => setRows(d)).catch(console.error).finally(() => setLoading(false));
  }, [router]);

  const clubs = ['all', ...Array.from(new Set(rows.map(r => r.club)))];

  const filtered = clubFilter === 'all' ? rows : rows.filter(r => r.club === clubFilter);

  // 月別グループ化
  const monthMap = new Map<string, MonthGroup>();
  for (const r of filtered) {
    if (!monthMap.has(r.year_month)) {
      monthMap.set(r.year_month, {
        year_month: r.year_month,
        rows: [],
        total_billing: 0,
        total_distribution: 0,
        recovery_rate: 0,
      });
    }
    const g = monthMap.get(r.year_month)!;
    g.rows.push(r);
    g.total_billing += r.billing_amount;
    g.total_distribution += r.distribution_amount;
  }
  for (const g of monthMap.values()) {
    g.recovery_rate = g.total_billing > 0
      ? Math.round((g.total_distribution / g.total_billing) * 1000) / 10
      : 0;
  }
  const months = Array.from(monthMap.values()).sort((a, b) => b.year_month.localeCompare(a.year_month));

  const grandBilling = months.reduce((s, m) => s + m.total_billing, 0);
  const grandDist = months.reduce((s, m) => s + m.total_distribution, 0);
  const grandRate = grandBilling > 0 ? Math.round((grandDist / grandBilling) * 1000) / 10 : 0;

  const toggleMonth = (ym: string) => {
    const next = new Set(expandedMonths);
    if (next.has(ym)) next.delete(ym); else next.add(ym);
    setExpandedMonths(next);
  };

  return (
    <div className="p-6 max-w-4xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-800">請求履歴</h1>

      {/* 累計サマリー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: '累計請求', value: formatMoney(grandBilling) },
          { label: '累計分配', value: formatMoney(grandDist) },
          { label: '通算回収率', value: formatRate(grandRate) },
        ].map(c => (
          <div key={c.label} className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 text-center">
            <p className="text-xs text-slate-400 mb-1">{c.label}</p>
            <p className="text-xl font-bold text-slate-800">{c.value}</p>
          </div>
        ))}
      </div>

      {/* クラブフィルター */}
      <div className="flex flex-wrap gap-2">
        {clubs.map(c => (
          <button
            key={c}
            onClick={() => setClubFilter(c)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              clubFilter === c
                ? 'bg-sky-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'
            }`}
          >
            {c === 'all' ? 'すべて' : c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-400">読み込み中...</p>
      ) : months.length === 0 ? (
        <p className="text-slate-400">データなし</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-xs text-slate-500">
                <th className="text-left py-3 px-4 font-medium">年月</th>
                <th className="text-right py-3 px-4 font-medium">請求額</th>
                <th className="text-right py-3 px-4 font-medium">分配額</th>
                <th className="text-right py-3 px-4 font-medium">差引</th>
                <th className="text-right py-3 px-4 font-medium">回収率</th>
                <th className="text-center py-3 px-4 font-medium">詳細</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {months.map(m => (
                <>
                  <tr
                    key={m.year_month}
                    className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => toggleMonth(m.year_month)}
                  >
                    <td className="py-3 px-4 font-medium text-slate-700">
                      {m.year_month}
                      {m.rows.length > 1 && (
                        <span className="ml-2 text-xs text-slate-400">{expandedMonths.has(m.year_month) ? '▲' : '▼'}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">{formatMoney(m.total_billing)}</td>
                    <td className="py-3 px-4 text-right text-emerald-600">{formatMoney(m.total_distribution)}</td>
                    <td className={`py-3 px-4 text-right font-medium ${m.total_distribution - m.total_billing >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {formatMoney(m.total_distribution - m.total_billing)}
                    </td>
                    <td className={`py-3 px-4 text-right font-bold ${m.recovery_rate >= 100 ? 'text-emerald-600' : 'text-slate-600'}`}>
                      {formatRate(m.recovery_rate)}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-400 text-xs">
                      {m.rows.length > 1 ? `${m.rows.length}クラブ` : m.rows[0]?.club}
                    </td>
                  </tr>
                  {expandedMonths.has(m.year_month) && m.rows.map(r => (
                    <tr key={`${m.year_month}-${r.club}`} className="bg-slate-50/50">
                      <td className="py-2 px-4 pl-8 text-slate-400 text-xs">{r.club}</td>
                      <td className="py-2 px-4 text-right text-xs text-slate-500">{formatMoney(r.billing_amount)}</td>
                      <td className="py-2 px-4 text-right text-xs text-emerald-500">{formatMoney(r.distribution_amount)}</td>
                      <td className={`py-2 px-4 text-right text-xs ${r.distribution_amount - r.billing_amount >= 0 ? 'text-emerald-500' : 'text-red-400'}`}>
                        {formatMoney(r.distribution_amount - r.billing_amount)}
                      </td>
                      <td className="py-2 px-4 text-right text-xs text-slate-400">
                        {r.billing_amount > 0 ? `${Math.round((r.distribution_amount / r.billing_amount) * 1000) / 10}%` : '-'}
                      </td>
                      <td />
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 border-t border-slate-200">
              <tr className="font-semibold text-slate-700">
                <td className="py-3 px-4">合計</td>
                <td className="py-3 px-4 text-right">{formatMoney(grandBilling)}</td>
                <td className="py-3 px-4 text-right text-emerald-600">{formatMoney(grandDist)}</td>
                <td className={`py-3 px-4 text-right ${grandDist - grandBilling >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {formatMoney(grandDist - grandBilling)}
                </td>
                <td className={`py-3 px-4 text-right font-bold ${grandRate >= 100 ? 'text-emerald-600' : 'text-slate-700'}`}>
                  {formatRate(grandRate)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
