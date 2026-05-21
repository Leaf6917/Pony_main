'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';
import { api } from '@/lib/api';

const CLUBS = ['シルク', 'サンデーR', 'キャロット', 'G1サラブレッドC', 'ユニオン', 'その他'];
const SEXES = ['牡', '牝', '騸'];
const COLORS = ['鹿毛', '黒鹿毛', '青鹿毛', '栗毛', '芦毛', '白毛', '青毛'];

interface HorseForm {
  horse_code: string;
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
  total_offering: string;
  unit_price: string;
  netkeiba_id: string;
  club_hp_url: string;
  catalog_pdf_url: string;
  notes: string;
  is_active: boolean;
  image_url: string;
}

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = 'w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300';

export default function EditHorsePage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);

  const [form, setForm] = useState<HorseForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    if (!u.is_admin) { router.push('/dashboard'); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getHorse(id).then((d: any) => {
      setForm({
        horse_code: d.horse_code || '',
        name: d.name || '',
        birth_date: d.birth_date || '',
        sex: d.sex || '牡',
        coat_color: d.coat_color || '鹿毛',
        father: d.father || '',
        mother: d.mother || '',
        stable: d.stable || '',
        breeder: d.breeder || '',
        club: d.club || '',
        club_class: d.club_class || '',
        total_offering: d.total_offering != null ? String(d.total_offering) : '',
        unit_price: d.unit_price != null ? String(d.unit_price) : '',
        netkeiba_id: d.netkeiba_id || '',
        club_hp_url: d.club_hp_url || '',
        catalog_pdf_url: d.catalog_pdf_url || '',
        notes: d.notes || '',
        is_active: d.is_active ?? true,
        image_url: d.image_url || '',
      });
    }).catch(() => router.push('/horses')).finally(() => setLoading(false));
  }, [id, router]);

  if (loading || !form) return <div className="p-8 text-slate-400">読み込み中...</div>;

  const set = (k: keyof HorseForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const v = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setForm(f => f ? { ...f, [k]: v } : f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.horse_code || !form.name) { setError('馬コードと馬名は必須です'); return; }
    setSaving(true); setError('');
    try {
      const payload = {
        ...form,
        total_offering: form.total_offering ? Number(form.total_offering) : null,
        unit_price: form.unit_price ? Number(form.unit_price) : null,
      };
      await api.updateHorse(id, payload);
      router.push(`/horses/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`「${form.name}」を削除しますか？この操作は取り消せません。`)) return;
    setDeleting(true);
    try {
      await api.deleteHorse(id);
      router.push('/horses');
    } catch (err) {
      setError(err instanceof Error ? err.message : '削除に失敗しました');
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600 text-sm">← 戻る</button>
        <h1 className="text-2xl font-bold text-slate-800">馬を編集: {form.name}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2">基本情報</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="馬コード" required>
              <input value={form.horse_code} onChange={set('horse_code')} className={inputCls} />
            </Field>
            <Field label="馬名" required>
              <input value={form.name} onChange={set('name')} className={inputCls} />
            </Field>
            <Field label="生年月日">
              <input type="date" value={form.birth_date} onChange={set('birth_date')} className={inputCls} />
            </Field>
            <Field label="性別">
              <select value={form.sex} onChange={set('sex')} className={inputCls}>
                {SEXES.map(s => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="毛色">
              <select value={form.coat_color} onChange={set('coat_color')} className={inputCls}>
                {COLORS.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="状態">
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="w-4 h-4 accent-sky-500" />
                <span className="text-sm text-slate-600">現役</span>
              </label>
            </Field>
            <Field label="父">
              <input value={form.father} onChange={set('father')} className={inputCls} />
            </Field>
            <Field label="母">
              <input value={form.mother} onChange={set('mother')} className={inputCls} />
            </Field>
            <Field label="厩舎">
              <input value={form.stable} onChange={set('stable')} className={inputCls} />
            </Field>
            <Field label="生産">
              <input value={form.breeder} onChange={set('breeder')} className={inputCls} />
            </Field>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2">クラブ・出資情報</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="クラブ">
              <select value={form.club} onChange={set('club')} className={inputCls}>
                <option value="">-- 選択 --</option>
                {CLUBS.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="クラス">
              <input value={form.club_class} onChange={set('club_class')} className={inputCls} />
            </Field>
            <Field label="募集総額（万円）">
              <input type="number" value={form.total_offering} onChange={set('total_offering')} className={inputCls} />
            </Field>
            <Field label="一口価格（万円）">
              <input type="number" value={form.unit_price} onChange={set('unit_price')} className={inputCls} />
            </Field>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2">外部リンク</h2>
          <Field label="netkeiba ID">
            <input value={form.netkeiba_id} onChange={set('netkeiba_id')} className={inputCls} />
          </Field>
          <Field label="クラブHP URL">
            <input type="url" value={form.club_hp_url} onChange={set('club_hp_url')} className={inputCls} />
          </Field>
          <Field label="カタログPDF URL">
            <input type="url" value={form.catalog_pdf_url} onChange={set('catalog_pdf_url')} className={inputCls} />
          </Field>
          <Field label="画像URL">
            <input type="url" value={form.image_url} onChange={set('image_url')} className={inputCls} />
          </Field>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <Field label="備考">
            <textarea value={form.notes} onChange={set('notes')} rows={3} className={inputCls} />
          </Field>
        </div>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-sky-500 hover:bg-sky-400 disabled:bg-sky-200 text-white font-semibold rounded-lg transition-colors"
            >
              {saving ? '保存中...' : '保存する'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            >
              キャンセル
            </button>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2.5 text-sm text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            {deleting ? '削除中...' : '削除'}
          </button>
        </div>
      </form>
    </div>
  );
}
