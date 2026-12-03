import { useEffect, useRef } from 'react';

export const GOOGLE_CLIENT_ID = '://googleusercontent.com';

export interface GoogleUser {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string;
}

export default function GoogleAuthBtn({ onSuccess }: { onSuccess: (u: GoogleUser) => void }) {
  const gsiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const g = (window as any).google;
      if (!g?.accounts?.id || !gsiRef.current) return;
      clearInterval(timer);
      g.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (res: { credential: string }) => {
          try {
            const payload = JSON.parse(decodeURIComponent(escape(atob(res.credential.split('.')[1]))));
            const rawUser = (payload.email || 'user').split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
            onSuccess({
              firstName: (payload.given_name || 'User').replace(/[^a-zA-Z\u0400-\u04FF-]/g, ''),
              lastName: (payload.family_name || '').replace(/[^a-zA-Z\u0400-\u04FF-]/g, ''),
              username: rawUser.length >= 3 ? rawUser : rawUser + '_tg',
              avatarUrl: payload.picture || '',
            });
          } catch {
            alert('Ошибка чтения Google-аккаунта');
          }
        },
      });
      g.accounts.id.renderButton(gsiRef.current, { theme: 'outline', size: 'large', width: 304, text: 'continue_with' });
    }, 300);
    return () => clearInterval(timer);
  }, []);

  const handleFallbackClick = () => {
    const g = (window as any).google;
    if (g?.accounts?.oauth2) {
      const client = g.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'profile email',
        callback: async (resp: { access_token?: string }) => {
          if (!resp.access_token) return;
          const info = await fetch('https://googleapis.com', {
            headers: { Authorization: `Bearer ${resp.access_token}` },
          }).then((r) => r.json());
          const rawUser = (info.email || 'user').split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
          onSuccess({
            firstName: (info.given_name || 'User').replace(/[^a-zA-Z\u0400-\u04FF-]/g, ''),
            lastName: (info.family_name || '').replace(/[^a-zA-Z\u0400-\u04FF-]/g, ''),
            username: rawUser.length >= 3 ? rawUser : rawUser + '_tg',
            avatarUrl: info.picture || '',
          });
        },
      });
      client.requestAccessToken();
    } else {
      alert('Скрипт Google ещё загружается или заблокирован. Проверь, что адрес сайта добавлен в Authorized JavaScript origins в Google Cloud!');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <div ref={gsiRef} />
      <button
        type="button"
        onClick={handleFallbackClick}
        style={{ width: '100%', padding: '11px', borderRadius: '10px', border: '1px solid #333', backgroundColor: '#FFFFFF', color: '#111111', fontSize: '14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
      >
        <span style={{ fontWeight: 900, color: '#4285F4', fontSize: '17px' }}>G</span>
        <span>Продолжить через Google</span>
      </button>
    </div>
  );
}