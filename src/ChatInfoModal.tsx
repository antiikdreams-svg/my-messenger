import { useState, useRef } from 'react';
import { X, Camera, MessageSquare, Bell, Phone, MoreHorizontal, Download, Edit2, Trash2, Image as ImageIcon, Mic, Link as LinkIcon, ShieldAlert, Copy, Check } from 'lucide-react';

export interface ChatMeta {
  id: string;
  title: string;
  type: 'dm' | 'group' | 'channel' | 'saved';
  peerUsername?: string;
  description?: string;
  avatarUrl?: string;
  avatarColor: string;
  initials: string;
  muted?: boolean;
  note?: string;
}

interface CreateProps {
  mode: 'group' | 'channel';
  onCreate: (title: string, desc: string, avatarUrl: string) => void;
  onClose: () => void;
  darkMode: boolean;
  accent: string;
}

export function CreateRoomModal({ mode, onCreate, onClose, darkMode, accent }: CreateProps) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const bg = darkMode ? '#141414' : '#FFFFFF';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader(); r.readAsDataURL(f);
    r.onload = () => setAvatarUrl(r.result as string);
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '380px', backgroundColor: bg, color: textCol, borderRadius: '16px', padding: '24px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <input type="file" accept="image/*" ref={fileRef} onChange={handleFile} style={{ display: 'none' }} />
          <div onClick={() => fileRef.current?.click()} style={{ width: '68px', height: '68px', borderRadius: '50%', background: avatarUrl ? `url(${avatarUrl}) center/cover` : '#0A0A0A', border: `2px solid ${accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
            {!avatarUrl && <Camera size={24} color={accent} />}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '12px', color: subCol, marginBottom: '4px' }}>{mode === 'channel' ? 'Название канала' : 'Название группы'}</div>
            <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', border: 'none', borderBottom: `2px solid ${accent}`, background: 'transparent', color: textCol, fontSize: '16px', padding: '4px 0', outline: 'none' }} />
          </div>
        </div>
        <input placeholder="Описание (необязательно)" value={desc} onChange={(e) => setDesc(e.target.value)} style={{ width: '100%', border: 'none', borderBottom: `1px solid ${darkMode ? '#333' : '#DDD'}`, background: 'transparent', color: textCol, fontSize: '14px', padding: '8px 0', outline: 'none', marginBottom: '24px' }} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px' }}>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: accent, fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>Отмена</button>
          <button onClick={() => { if (title.trim()) { onCreate(title.trim(), desc.trim(), avatarUrl); onClose(); } }} style={{ background: 'transparent', border: 'none', color: accent, fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>Создать</button>
        </div>
      </div>
    </div>
  );
}
interface InfoProps {
  chat: ChatMeta;
  messages: { text?: string; imageUrl?: string; audioUrl?: string; senderName?: string; time: string }[];
  onUpdateChat: (updated: ChatMeta) => void;
  onClearHistory: () => void;
  onCall: () => void;
  onClose: () => void;
  darkMode: boolean;
  accent: string;
}

export function ChatInfoModal({ chat, messages, onUpdateChat, onClearHistory, onCall, onClose, darkMode, accent }: InfoProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(chat.title);
  const [editDesc, setEditDesc] = useState(chat.description || '');
  const [editNote, setEditNote] = useState(chat.note || '');
  const [editAvatar, setEditAvatar] = useState(chat.avatarUrl || '');
  const [copied, setCopied] = useState(false);
  const avatarRef = useRef<HTMLInputElement>(null);

  const bg = darkMode ? '#141414' : '#FFFFFF';
  const cardBg = darkMode ? '#1E1E1E' : '#F4F4F5';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';
  const isRoom = chat.type === 'group' || chat.type === 'channel';

  const photoCount = messages.filter((m) => m.imageUrl).length;
  const audioCount = messages.filter((m) => m.audioUrl).length;
  const linkCount = messages.filter((m) => m.text && (m.text.includes('http://') || m.text.includes('https://'))).length;
  const inviteLink = `${window.location.origin}/#join=${chat.id}`;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader(); r.readAsDataURL(f);
    r.onload = () => setEditAvatar(r.result as string);
  };

  const exportChat = () => {
    const dump = messages.map((m) => `[${m.time}] ${m.senderName || 'Вы'}: ${m.text || (m.imageUrl ? '[Медиа]' : '[Голосовое]')}`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([dump || 'История пуста'], { type: 'text/plain;charset=utf-8' }));
    a.download = `${chat.title}_export.txt`;
    a.click(); setMoreOpen(false);
  };
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '400px', maxHeight: '88vh', overflowY: 'auto', backgroundColor: bg, color: textCol, borderRadius: '16px', padding: '20px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontWeight: 700, fontSize: '16px' }}>{editing ? (chat.type === 'channel' ? 'Управление каналом' : chat.type === 'group' ? 'Управление группой' : 'Изменить контакт') : 'Информация'}</span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: subCol, cursor: 'pointer' }}><X size={22} /></button>
        </div>

        {editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {isRoom && (
              <div style={{ textAlign: 'center' }}>
                <input type="file" accept="image/*" ref={avatarRef} onChange={handleAvatarChange} style={{ display: 'none' }} />
                <div onClick={() => avatarRef.current?.click()} style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto', background: editAvatar ? `url(${editAvatar}) center/cover` : chat.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer' }}>
                  {!editAvatar && <Camera size={26} />}
                </div>
                <div style={{ fontSize: '12px', color: accent, marginTop: '6px' }}>Нажми, чтобы сменить фото</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: '12px', color: subCol, marginBottom: '4px' }}>{isRoom ? 'Название' : 'Имя'}</div>
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ width: '100%', padding: '8px 0', border: 'none', borderBottom: `2px solid ${accent}`, background: 'transparent', color: textCol, fontSize: '15px', outline: 'none' }} />
            </div>
            {isRoom ? (
              <div>
                <div style={{ fontSize: '12px', color: subCol, marginBottom: '4px' }}>Описание</div>
                <input value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Расскажите о канале или группе..." style={{ width: '100%', padding: '8px 0', border: 'none', borderBottom: '1px solid #333', background: 'transparent', color: textCol, fontSize: '14px', outline: 'none' }} />
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '12px', color: subCol, marginBottom: '4px' }}>Заметка (видите только Вы)</div>
                <input value={editNote} onChange={(e) => setEditNote(e.target.value)} style={{ width: '100%', padding: '8px 0', border: 'none', borderBottom: '1px solid #333', background: 'transparent', color: textCol, fontSize: '14px', outline: 'none' }} />
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '10px' }}>
              <button onClick={() => setEditing(false)} style={{ background: 'transparent', border: 'none', color: accent, fontWeight: 600, cursor: 'pointer' }}>Отмена</button>
              <button onClick={() => { onUpdateChat({ ...chat, title: editTitle.trim() || chat.title, description: editDesc, note: editNote, avatarUrl: editAvatar }); setEditing(false); }} style={{ background: 'transparent', border: 'none', color: accent, fontWeight: 700, cursor: 'pointer' }}>Сохранить</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ width: '84px', height: '84px', borderRadius: '50%', margin: '0 auto 10px', background: chat.avatarUrl ? `url(${chat.avatarUrl}) center/cover` : chat.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '28px', fontWeight: 'bold' }}>
                {!chat.avatarUrl && chat.initials}
              </div>
              <div style={{ fontSize: '19px', fontWeight: 700 }}>{chat.title}</div>
              <div style={{ fontSize: '13px', color: accent }}>{chat.type === 'channel' ? 'публичный канал' : chat.type === 'group' ? 'группа • участники онлайн' : chat.peerUsername ? `@${chat.peerUsername}` : 'в сети'}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px', position: 'relative' }}>
              <button onClick={onClose} style={{ backgroundColor: cardBg, border: 'none', borderRadius: '10px', padding: '10px 4px', color: textCol, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', fontSize: '12px' }}><MessageSquare size={18} color={accent} /> Чат</button>
              <button onClick={() => onUpdateChat({ ...chat, muted: !chat.muted })} style={{ backgroundColor: cardBg, border: 'none', borderRadius: '10px', padding: '10px 4px', color: textCol, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', fontSize: '12px' }}><Bell size={18} color={chat.muted ? '#E53935' : accent} /> {chat.muted ? 'Без зв.' : 'Звук'}</button>
              <button onClick={() => { onClose(); onCall(); }} style={{ backgroundColor: cardBg, border: 'none', borderRadius: '10px', padding: '10px 4px', color: textCol, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', fontSize: '12px' }}><Phone size={18} color={accent} /> Звонок</button>
              <button onClick={() => setMoreOpen(!moreOpen)} style={{ backgroundColor: cardBg, border: 'none', borderRadius: '10px', padding: '10px 4px', color: textCol, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', fontSize: '12px' }}><MoreHorizontal size={18} color={accent} /> Ещё</button>

              {moreOpen && (
                <div style={{ position: 'absolute', top: '62px', right: 0, width: '220px', backgroundColor: '#1F1F1F', borderRadius: '12px', padding: '6px', boxShadow: '0 8px 24px rgba(0,0,0,0.6)', zIndex: 10 }}>
                  {chat.type !== 'saved' && (
                    <button onClick={() => { setMoreOpen(false); setEditing(true); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 10px', background: 'transparent', border: 'none', color: '#fff', fontSize: '13px', cursor: 'pointer', textAlign: 'left' }}><Edit2 size={15} /> {isRoom ? 'Управление' : 'Изменить контакт'}</button>
                  )}
                  <button onClick={exportChat} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 10px', background: 'transparent', border: 'none', color: '#fff', fontSize: '13px', cursor: 'pointer', textAlign: 'left' }}><Download size={15} /> Экспорт истории чата</button>
                  <button onClick={() => { setMoreOpen(false); onClearHistory(); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 10px', background: 'transparent', border: 'none', color: '#E53935', fontSize: '13px', cursor: 'pointer', textAlign: 'left' }}><Trash2 size={15} /> Очистить историю</button>
                </div>
              )}
            </div>

            {isRoom && (
              <div onClick={() => { navigator.clipboard.writeText(inviteLink); setCopied(true); setTimeout(() => setCopied(false), 1500); }} style={{ backgroundColor: cardBg, padding: '10px 12px', borderRadius: '10px', marginBottom: '12px', fontSize: '13px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: accent }}>{inviteLink}<div style={{ fontSize: '11px', color: subCol }}>Пригласительная ссылка (нажми, чтобы скопировать)</div></div>
                {copied ? <Check size={16} color="#4FAE4E" /> : <Copy size={16} color={subCol} />}
              </div>
            )}

            {chat.description && <div style={{ backgroundColor: cardBg, padding: '10px 12px', borderRadius: '10px', marginBottom: '12px', fontSize: '13px' }}>{chat.description}<div style={{ fontSize: '11px', color: subCol, marginTop: '2px' }}>Описание</div></div>}
            {chat.note && <div style={{ backgroundColor: cardBg, padding: '10px 12px', borderRadius: '10px', marginBottom: '12px', fontSize: '13px' }}>{chat.note}<div style={{ fontSize: '11px', color: subCol, marginTop: '2px' }}>Заметка</div></div>}

            <div style={{ backgroundColor: cardBg, borderRadius: '12px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><ImageIcon size={18} color={accent} /> <span>{photoCount} фотографий</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><Mic size={18} color={accent} /> <span>{audioCount} голосовых сообщений</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><LinkIcon size={18} color={accent} /> <span>{linkCount} ссылок</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><ShieldAlert size={18} color={subCol} /> <span>Всего сообщений: {messages.length}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}