export const GOOGLE_CLIENT_ID = '://googleusercontent.com';

export interface GoogleUser {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string;
}

const loadGsi = (): Promise<any> =>
  new Promise((resolve, reject) => {
    if ((window as any).google?.accounts?.oauth2) return resolve((window as any).google);
    const s = document.createElement('script');
    s.src = 'https://google.com';
    s.async = true;
    s.onload = () => resolve((window as any).google);
    s.onerror = () => reject(new Error('Не удалось загрузить скрипт Google (проверь VPN/блокировщик)'));
    document.head.appendChild(s);
  });

export default function GoogleAuthBtn({ onSuccess }: { onSuccess: (u: GoogleUser) => void }) {
  const handleGoogleLogin = async () => {
    try {
      const g = await loadGsi();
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
    } catch (e: any) {
      alert(e.message || 'Ошибка Google OAuth');
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      style={{ width: '100%', padding: '11px', borderRadius: '10px', border: '1px solid #333', backgroundColor: '#FFFFFF', color: '#111111', fontSize: '14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
    >
      <span style={{ fontWeight: 900, color: '#4285F4', fontSize: '17px' }}>G</span>
      <span>Продолжить через Google</span>
    </button>
  );
}