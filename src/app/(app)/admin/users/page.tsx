'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredUser } from '@/lib/auth';
import { api } from '@/lib/api';

interface User {
  id: number;
  username: string;
  display_name: string;
  is_admin: boolean;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ username: '', display_name: '', is_admin: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const d = await api.getUsers() as any[];
    setUsers(d);
  };

  useEffect(() => {
    const u = getStoredUser();
    if (!u) { router.push('/'); return; }
    if (!u.is_admin) { router.push('/dashboard'); return; }
    load().catch(console.error).finally(() => setLoading(false));
  }, [router]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.display_name) { setError('ユーザー名と表示名は必須です'); return; }
    setSaving(true); setError('');
    try {
      await api.createUser(form);
      setForm({ username: '', display_name: '', is_admin: false });
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : '作成に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: User) => {
    if (!confirm(`「${u.display_name}」を削除しますか？`)) return;
    try {
      await api.deleteUser(u.id);
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : '削除に失敗しました');
    }
  };

  const inputCls = 'w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300';

  return (
    <div className="p-6 max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">ユーザー管理</h1>
        <button
          onClick={() => setShowForm(s => !s)}
          className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {showForm ? 'キャンセル' : '＋ ユーザー追加'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-700">新規ユーザー追加</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">ユーザー名 *</label>
              <input
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                className={inputCls}
                placeholder="user2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">表示名 *</label>
              <input
                value={form.display_name}
                onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))}
                className={inputCls}
                placeholder="田中太郎"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_admin}
              onChange={e => setForm(f => ({ ...f, is_admin: e.target.checked }))}
              className="w-4 h-4 accent-sky-500"
            />
            <span className="text-sm text-slate-600">管理者権限を付与</span>
          </label>
          {error && <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-sky-500 hover:bg-sky-400 disabled:bg-sky-200 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            {saving ? '追加中...' : '追加する'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-slate-400">読み込み中...</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-xs text-slate-500">
                <th className="text-left py-3 px-4 font-medium">表示名</th>
                <th className="text-left py-3 px-4 font-medium">ユーザー名</th>
                <th className="text-center py-3 px-4 font-medium">権限</th>
                <th className="text-center py-3 px-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-700">{u.display_name}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-xs">{u.username}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.is_admin ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500'}`}>
                      {u.is_admin ? '管理者' : '一般'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleDelete(u)}
                      className="text-xs text-red-400 hover:text-red-600 border border-red-100 hover:border-red-300 px-3 py-1 rounded-lg transition-colors"
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
        <p className="font-semibold mb-1">ご注意</p>
        <ul className="text-xs space-y-1 list-disc list-inside text-amber-600">
          <li>パスワードは全ユーザー共通（.envの SHARED_PASSWORD で設定）</li>
          <li>ユーザー名はログイン時の識別子です（変更不可）</li>
          <li>馬との紐付けは出資情報から行ってください</li>
        </ul>
      </div>
    </div>
  );
}
