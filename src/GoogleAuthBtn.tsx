import { useEffect } from 'react';

export const GOOGLE_CLIENT_ID = '://googleusercontent.com';

export interface GoogleUser {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string;
}

export default function GoogleAuthBtn({ onSuccess }: { onSuccess: (u: GoogleUser) => void }) {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes('access_token=')) return;
    const params = new URLSearchParams(hash.replace('#', ''));
    const token = params.get('access_token');
    if (!token) return;
    window.history.replaceState(null, '', window.location.pathname);
    fetch('https://googleapis.com', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((info) => {
        const rawUser = (info.email || 'user').split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        onSuccess({
          firstName: (info.given_name || 'User').replace(/[^a-zA-Z\u0400-\u04FF-]/g, ''),
          lastName: (info.family_name || '').replace(/[^a-zA-Z\u0400-\u04FF-]/g, ''),
          username: rawUser.length >= 3 ? rawUser : rawUser + '_tg',
          avatarUrl: info.picture || '',
        });
      });
  }, []);

  const handleDirectRedirect = () => {
    const redirectUri = encodeURIComponent(window.location.origin);
    const scope = encodeURIComponent('profile email');
    window.location.href = `https://google.com{GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=token&scope=${scope}&prompt=select_account`;
  };

  return (
    <button
      type="button"
      onClick={handleDirectRedirect}
      style={{ width: '100%', padding: '11px', borderRadius: '10px', border: '1px solid #333', backgroundColor: '#FFFFFF', color: '#111111', fontSize: '14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
    >
      <span style={{ fontWeight: 900, color: '#4285F4', fontSize: '17px' }}>G</span>
      <span>Продолжить через Google</span>
    </button>
  );
}