import { useState } from 'react';
import { Search, Menu, Moon, User, Users, Megaphone, Bookmark, Settings, AtSign, ChevronDown, Plus } from 'lucide-react';
import { type UserProfile } from './ProfileModal';
import { type AppTheme } from './SettingsModal';
import { type ChatMeta } from './ChatInfoModal';
import { tr } from './i18n';

export interface Message { id: string; text?: string; imageUrl?: string; audioUrl?: string; audioDuration?: string; sender: 'me' | 'other'; senderName?: string; senderUsername?: string; senderColor?: string; time: string; reaction?: string; replyTo?: { senderName: string; text: string }; }
export interface Chat extends ChatMeta { messages: Message[]; }

interface Props {
  profile: UserProfile;
  accounts: UserProfile[];
  theme: AppTheme;
  darkMode: boolean;
  chats: Chat[];
  activeId: string;
  onSelectChat: (id: string) => void;
  onOpenDirect: (name: string, username: string) => void;
  onSwitchAccount: (acc: UserProfile) => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenCreate: (mode: 'group' | 'channel') => void;
  onToggleDark: () => void;
}
export default function Sidebar({ profile, accounts, theme, darkMode, chats, activeId, onSelectChat, onOpenDirect, onSwitchAccount, onLogout, onOpenProfile, onOpenSettings, onOpenCreate, onToggleDark }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accOpen, setAccOpen] = useState(false);
  const [folder, setFolder] = useState<string>('all');
  const [search, setSearch] = useState('');

  const bg = darkMode ? theme.surfaceBg : '#FFFFFF';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';
  const borderCol = darkMode ? '#1F1F1F' : '#E4E4E5';
  const t = (k: string) => tr(theme.lang, k);

  const menuItems = [
    { icon: <User size={20} color={subCol} />, label: t('myProfile'), action: () => { setMenuOpen(false); onOpenProfile(); } },
    { icon: <AtSign size={20} color={subCol} />, label: '@username', action: () => { const u = prompt('@username:'); if (u?.trim()) onOpenDirect('@' + u.trim().replace('@', ''), u.trim().replace('@', '')); setMenuOpen(false); } },
    { icon: <Users size={20} color={subCol} />, label: t('createGroup'), action: () => { setMenuOpen(false); onOpenCreate('group'); } },
    { icon: <Megaphone size={20} color={subCol} />, label: t('createChannel'), action: () => { setMenuOpen(false); onOpenCreate('channel'); } },
    { icon: <Bookmark size={20} color={subCol} />, label: t('saved'), action: () => { onSelectChat('saved'); setMenuOpen(false); } },
    { icon: <Settings size={20} color={subCol} />, label: t('settings'), action: () => { setMenuOpen(false); onOpenSettings(); } },
  ];

  const filtered = chats.filter((c) => {
    const ok = c.title.toLowerCase().includes(search.toLowerCase());
    const custom = (theme.folders || []).find((f) => f.id === folder);
    if (custom) return ok && (custom.chatIds.length > 0 ? custom.chatIds.includes(c.id) : (folder === 'dm' ? c.type === 'dm' : folder === 'group' ? (c.type === 'group' || c.type === 'channel') : true));
    return ok;
  });

  return (
    <>
      {menuOpen && (
        <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 50 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '285px', height: '100%', backgroundColor: bg, color: textCol, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            <div style={{ padding: '18px 20px', background: `linear-gradient(135deg, ${theme.accent} 0%, #0A0A0A 100%)`, color: '#fff' }}>
              <div onClick={() => { setMenuOpen(false); onOpenProfile(); }} style={{ width: '54px', height: '54px', borderRadius: '50%', background: profile.avatarUrl ? `url(${profile.avatarUrl}) center/cover` : 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '20px', marginBottom: '12px', cursor: 'pointer' }}>
                {!profile.avatarUrl && profile.name.slice(0, 2).toUpperCase()}
              </div>
              <div onClick={() => setAccOpen(!accOpen)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px' }}>{profile.name}</div>
                  <div style={{ fontSize: '12px', opacity: 0.8 }}>@{profile.username}</div>
                </div>
                <ChevronDown size={20} style={{ transform: accOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
              </div>
            </div>
            {accOpen && (
              <div style={{ backgroundColor: '#0A0A0A', borderBottom: `1px solid ${borderCol}`, padding: '6px 0' }}>
                {accounts.map((acc) => (
                  <div key={acc.username} onClick={() => { onSwitchAccount(acc); setAccOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 20px', cursor: 'pointer', backgroundColor: acc.username === profile.username ? 'rgba(155,17,30,0.25)' : 'transparent' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: acc.nameColor || theme.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>{acc.name.slice(0, 2).toUpperCase()}</div>
                    <span style={{ fontSize: '14px' }}>{acc.name}</span>
                  </div>
                ))}
                <button onClick={() => { setAccOpen(false); setMenuOpen(false); onLogout(); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px', background: 'transparent', border: 'none', color: theme.accent, fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}><Plus size={18} /> +</button>
              </div>
            )}
            <div style={{ padding: '8px 0', flex: 1 }}>
              {menuItems.map((item, idx) => (
                <button key={idx} onClick={item.action} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '18px', padding: '12px 20px', background: 'transparent', border: 'none', color: textCol, fontSize: '15px', cursor: 'pointer', textAlign: 'start' }}>{item.icon} <span>{item.label}</span></button>
              ))}
              <div onClick={onToggleDark} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px', fontSize: '15px' }}><Moon size={20} color={subCol} /> <span>{t('nightMode')}</span></div>
                <div style={{ width: '36px', height: '20px', borderRadius: '10px', backgroundColor: darkMode ? theme.accent : '#CCC', position: 'relative' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '2px', left: darkMode ? '18px' : '2px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ width: '340px', backgroundColor: bg, borderRight: `1px solid ${borderCol}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ height: '56px', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => setMenuOpen(true)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px' }}><Menu size={22} color={subCol} /></button>
          <div style={{ flex: 1, height: '38px', backgroundColor: darkMode ? '#1E1E1E' : '#F4F4F5', borderRadius: '20px', display: 'flex', alignItems: 'center', padding: '0 14px', gap: '8px' }}>
            <Search size={16} color={subCol} />
            <input style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', width: '100%', color: textCol }} placeholder={t('search')} value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && search.startsWith('@')) { onOpenDirect(search, search.slice(1)); setSearch(''); } }} />
          </div>
        </div>
        {theme.showFolders && (
          <div style={{ display: 'flex', borderBottom: `1px solid ${borderCol}`, padding: '0 12px', gap: '16px', overflowX: 'auto' }}>
            {[{ id: 'all', name: t('allChats') }, ...(theme.folders || [])].map((f) => (
              <button key={f.id} onClick={() => setFolder(f.id)} style={{ padding: '8px 4px', background: 'transparent', border: 'none', borderBottom: folder === f.id ? `2px solid ${theme.accent}` : '2px solid transparent', color: folder === f.id ? theme.accent : subCol, fontWeight: 600, fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap' }}>{f.name}</button>
            ))}
          </div>
        )}
        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>
          {filtered.map((chat) => {
            const isSel = chat.id === activeId;
            const last = chat.messages[chat.messages.length - 1];
            return (
              <div key={chat.id} onClick={() => onSelectChat(chat.id)} style={{ display: 'flex', alignItems: 'center', padding: '10px', borderRadius: '12px', cursor: 'pointer', gap: '12px', marginBottom: '2px', backgroundColor: isSel ? theme.accent : 'transparent' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: chat.avatarUrl ? `url(${chat.avatarUrl}) center/cover` : chat.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, flexShrink: 0 }}>{!chat.avatarUrl && chat.initials}</div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600, fontSize: '15px', color: isSel ? '#fff' : textCol }}>{chat.id === 'saved' ? t('saved') : chat.title}</span>
                    <span style={{ fontSize: '12px', color: isSel ? 'rgba(255,255,255,0.8)' : subCol }}>{last?.time}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: isSel ? 'rgba(255,255,255,0.9)' : subCol, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {last?.imageUrl ? '🖼️' : last?.audioUrl ? '🎤' : last?.text || t('noMsgs')}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}