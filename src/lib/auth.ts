export interface AuthUser {
  id: number;
  username: string;
  display_name: string;
  is_admin: boolean;
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeUser(user: AuthUser) {
  localStorage.setItem('auth_user', JSON.stringify(user));
  localStorage.setItem('username', user.username);
}

export function clearUser() {
  localStorage.removeItem('auth_user');
  localStorage.removeItem('username');
}

/** 生年月日(YYYY-MM-DD)から年齢文字列を計算 */
export function calcAge(birthDate: string): string {
  if (!birthDate) return '-';
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return `${age}歳`;
}

/** 金額を万円表示にフォーマット */
export function formatMoney(amount: number | null | undefined): string {
  if (amount == null) return '-';
  if (Math.abs(amount) >= 10000) return `${(amount / 10000).toFixed(0)}万円`;
  return `${amount.toLocaleString()}円`;
}

/** 回収率を % 表示にフォーマット */
export function formatRate(rate: number | null | undefined): string {
  if (rate == null) return '-';
  return `${rate}%`;
}
