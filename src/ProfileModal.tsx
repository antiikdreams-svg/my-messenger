import { useState, useRef } from 'react';
import { X, Camera, Check } from 'lucide-react';

export interface UserProfile {
  name: string;
  username: string;
  phone: string;
  bio: string;
  birthday: string;
  music: string;
  nameColor: string;
  avatarUrl: string;
}

interface Props {
  profile: UserProfile;
  hidePhone?: boolean;
  onSave: (p: UserProfile) => void;
  onClose: () => void;
  darkMode: boolean;
}

const COLORS = ['#9B111E', '#E56555', '#3390EC', '#4FAE4E', '#A18CD1', '#F5A623'];

export default function ProfileModal({ profile, hidePhone, onSave, onClose, darkMode }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<UserProfile>(profile);
  const fileRef = useRef<HTMLInputElement>(null);

  const bg = darkMode ? '#121212' : '#FFFFFF';
  const cardBg = darkMode ? '#1C1C1C' : '#F4F4F5';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader(); r.readAsDataURL(f);
    r.onload = () => setForm({ ...form, avatarUrl: r.result as string });
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '400px', maxHeight: '88vh', overflowY: 'auto', backgroundColor: bg, color: textCol, borderRadius: '16px', padding: '20px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontWeight: 700, fontSize: '18px' }}>{editing ? 'Редактировать профиль' : 'Мой профиль'}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {!editing && (
              <button onClick={() => setEditing(true)} style={{ backgroundColor: '#9B111E', color: '#fff', border: 'none', borderRadius: '8px', padding: '5px 12px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Изменить</button>
            )}
            <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: subCol, cursor: 'pointer' }}><X size={22} /></button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <input type="file" accept="image/*" ref={fileRef} onChange={handlePhoto} style={{ display: 'none' }} />
          <div onClick={() => editing && fileRef.current?.click()} style={{ width: '88px', height: '88px', borderRadius: '50%', margin: '0 auto 10px', background: form.avatarUrl ? `url(${form.avatarUrl}) center/cover` : 'linear-gradient(135deg, #9B111E, #3390EC)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '28px', fontWeight: 'bold', cursor: editing ? 'pointer' : 'default', position: 'relative' }}>
            {!form.avatarUrl && form.name.slice(0, 2).toUpperCase()}
            {editing && <div style={{ position: 'absolute', bottom: 0, right: 0, backgroundColor: '#9B111E', borderRadius: '50%', padding: '6px', display: 'flex' }}><Camera size={14} color="#fff" /></div>}
          </div>
          {!editing && <div style={{ fontSize: '20px', fontWeight: 700, color: form.nameColor }}>{form.name}</div>}
          {!editing && <div style={{ fontSize: '13px', color: '#9B111E' }}>в сети</div>}
        </div>

        {editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input placeholder="Имя и фамилия" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: 'none', backgroundColor: cardBg, color: textCol, fontSize: '14px' }} />
            <input placeholder="Username (только английские буквы)" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() })} style={{ padding: '10px', borderRadius: '10px', border: 'none', backgroundColor: cardBg, color: textCol, fontSize: '14px' }} />
            <div style={{ padding: '10px', borderRadius: '10px', backgroundColor: cardBg, color: subCol, fontSize: '14px' }}>🔒 {form.phone} (смена номера только через владельца)</div>
            <input placeholder="О себе" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: 'none', backgroundColor: cardBg, color: textCol, fontSize: '14px' }} />
            <div>
              <div style={{ fontSize: '12px', color: subCol, marginBottom: '6px' }}>Цвет имени</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {COLORS.map((c) => (
                  <div key={c} onClick={() => setForm({ ...form, nameColor: c })} style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: c, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{form.nameColor === c && <Check size={14} color="#fff" />}</div>
                ))}
              </div>
            </div>
            <button onClick={() => { if (form.name.trim() && form.username.trim()) { onSave(form); setEditing(false); } }} style={{ padding: '11px', borderRadius: '10px', border: 'none', backgroundColor: '#9B111E', color: '#fff', fontWeight: 700, cursor: 'pointer', marginTop: '4px' }}>Сохранить изменения</button>
          </div>
        ) : (
          <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div><div style={{ fontSize: '15px', fontWeight: 500 }}>{hidePhone ? 'Скрыт (настройки приватности)' : form.phone}</div><div style={{ fontSize: '12px', color: subCol }}>Телефон</div></div>
            <div><div style={{ fontSize: '15px', fontWeight: 500 }}>{form.bio || 'О себе пока ничего не написано'}</div><div style={{ fontSize: '12px', color: subCol }}>О себе</div></div>
            <div><div style={{ fontSize: '15px', fontWeight: 500, color: '#9B111E' }}>@{form.username}</div><div style={{ fontSize: '12px', color: subCol }}>Имя пользователя</div></div>
          </div>
        )}
      </div>
    </div>
  );
}
