'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { storeUser, getStoredUser } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [users, setUsers] = useState<{ username: string; display_name: string }[]>([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getStoredUser()) { router.replace('/dashboard'); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    api.getAuthUsers().then((data: any) => setUsers(data)).catch(() => {});
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) { setError('ユーザーを選択してください'); return; }
    setLoading(true);
    setError('');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const user = await api.login(username, password) as any;
      storeUser(user);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ログインに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* ロゴ */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🏇</div>
          <h1 className="text-3xl font-bold text-white tracking-wide">Pony Manager</h1>
          <p className="text-sky-300 text-sm mt-1">出資馬管理システム</p>
        </div>

        {/* カード */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-7 shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-5">
            {/* ユーザー選択 */}
            <div>
              <label className="block text-sm text-sky-200 font-medium mb-1.5">ユーザー</label>
              {users.length > 0 ? (
                <select
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                >
                  <option value="" className="text-slate-900">-- 選択 --</option>
                  {users.map(u => (
                    <option key={u.username} value={u.username} className="text-slate-900">
                      {u.display_name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="ユーザー名"
                  className="w-full px-4 py-2.5 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              )}
            </div>

            {/* パスワード */}
            <div>
              <label className="block text-sm text-sky-200 font-medium mb-1.5">パスワード</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="パスワード"
                className="w-full px-4 py-2.5 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            {/* エラー */}
            {error && (
              <p className="text-sm text-red-300 bg-red-900/30 border border-red-400/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            {/* ボタン */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-sky-500 hover:bg-sky-400 disabled:bg-sky-800 text-white font-semibold rounded-lg transition-colors"
            >
              {loading ? 'ログイン中...' : 'ログイン'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
