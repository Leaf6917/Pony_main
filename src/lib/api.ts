const API_BASE = 'http://127.0.0.1:8000';

function getUsername(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('username') || '';
}

async function req<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-username': getUsername(),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'APIエラー');
  }
  return res.json() as T;
}

const json = (body: object) => JSON.stringify(body);

export const api = {
  // 認証
  login: (username: string, password: string) =>
    req('/auth/login', { method: 'POST', body: json({ username, password }) }),
  getAuthUsers: () => req('/auth/users'),

  // 馬
  getHorses: () => req('/horses'),
  getHorse: (id: number) => req(`/horses/${id}`),
  createHorse: (data: object) => req('/horses', { method: 'POST', body: json(data) }),
  updateHorse: (id: number, data: object) => req(`/horses/${id}`, { method: 'PUT', body: json(data) }),
  deleteHorse: (id: number) => req(`/horses/${id}`, { method: 'DELETE' }),

  // 出資
  createInvestment: (data: object) => req('/investments', { method: 'POST', body: json(data) }),

  // 請求
  getBillingSummary: () => req('/billing/summary'),
  createBilling: (data: object) => req('/billing', { method: 'POST', body: json(data) }),

  // 出走予定
  getSchedules: () => req('/schedules'),
  createSchedule: (data: object) => req('/schedules', { method: 'POST', body: json(data) }),

  // ダッシュボード
  getDashboard: () => req('/dashboard'),

  // ユーザー管理
  getUsers: () => req('/users'),
  createUser: (data: object) => req('/users', { method: 'POST', body: json(data) }),
  deleteUser: (id: number) => req(`/users/${id}`, { method: 'DELETE' }),
};
