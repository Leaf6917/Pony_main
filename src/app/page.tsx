'use client';

import { useEffect, useState } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/users/')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`エラーが発生しました：${response.status}`);
        }
        return response.json();
      })
      .then((data: User[]) => setUsers(data))
      .catch((error) => setError(error.message));
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">ユーザー一覧（FastAPIから取得）</h1>

      {error && <div className="text-red-500">エラー: {error}</div>}

      {users.length > 0 ? (
        <ul className="list-disc pl-5">
          {users.map((user) => (
            <li key={user.id}>
              {user.name} - {user.email}
            </li>
          ))}
        </ul>
      ) : (
        !error && <div>データがありません。</div>
      )}
    </div>
  );
}
