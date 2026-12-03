import GoogleAuthBtn from './GoogleAuthBtn';
import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import ProfileModal, { type UserProfile } from './ProfileModal';
import SettingsModal, { type AppTheme, WALLPAPERS } from './SettingsModal';
import CallModal from './CallModal';
import RightMediaPanel from './RightMediaPanel';
import { CreateRoomModal, ChatInfoModal } from './ChatInfoModal';
import Sidebar, { type Chat, type Message } from './Sidebar';
import ChatArea from './ChatArea';

const socket = io();

const INITIAL_CHATS: Chat[] = [
  { id: 'friends', title: 'Общий чат друзей', type: 'group', avatarColor: 'linear-gradient(135deg, #9B111E 0%, #4A0404 100%)', initials: 'ЧД', description: 'Общая комната для всех друзей', messages: [] },
  { id: 'saved', title: 'Избранное', type: 'saved', avatarColor: 'linear-gradient(135deg, #3390EC 0%, #2B7DE9 100%)', initials: '★', description: 'Облачное хранилище', messages: [] },
];

const formatRuPhone = (val: string) => {
  let digits = val.replace(/\D/g, '');
  if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (!digits) return '+7 ';
  let res = '+7 (' + digits.slice(0, 3);
  if (digits.length >= 3) res += ') ' + digits.slice(3, 6);
  if (digits.length >= 6) res += '-' + digits.slice(6, 8);
  if (digits.length >= 8) res += '-' + digits.slice(8, 10);
  return res;
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() => { const s = localStorage.getItem('tg_profile'); return s ? JSON.parse(s) : null; });
  const [accounts, setAccounts] = useState<UserProfile[]>(() => { const a = localStorage.getItem('tg_accounts'); return a ? JSON.parse(a) : []; });
  const [theme, setTheme] = useState<AppTheme>(() => {
    const def: AppTheme = {
      wallpaper: WALLPAPERS[0].value, accent: '#9B111E', surfaceBg: '#121212', fontSize: 15, uiScale: 100, lang: 'ru',
      sounds: true, hideOnline: false, hidePhone: false, doubleClickAction: 'react', showFolders: true,
      folders: [{ id: 'dm', name: 'Личные', chatIds: [] }, { id: 'group', name: 'Группы', chatIds: [] }],
      lowPower: false, privacyWhoPhone: 'Никто', privacyWhoCall: 'Все', privacyWhoForward: 'Все', twoFactorPass: '', autoDelete: 'Выкл'
    };
    const s = localStorage.getItem('tg_theme');
    return s ? { ...def, ...JSON.parse(s) } : def;
  });
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneInput, setPhoneInput] = useState('+7 ');
  const [userInput, setUserInput] = useState('');
  const [googleAvatar, setGoogleAvatar] = useState('');
  const [regError, setRegError] = useState('');
  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS);
  const [activeId, setActiveId] = useState('friends');
  const [text, setText] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [createMode, setCreateMode] = useState<'group' | 'channel' | null>(null);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [callState, setCallState] = useState<{ peerName: string; peerUsername: string; isIncoming: boolean; offer?: RTCSessionDescriptionInit } | null>(null);
  const activeChat = chats.find((c) => c.id === activeId) || chats[0];

  const updateProfile = (newProf: UserProfile) => {
    setProfile(newProf); localStorage.setItem('tg_profile', JSON.stringify(newProf));
    const next = [newProf, ...accounts.filter((a) => a.username !== newProf.username)];
    setAccounts(next); localStorage.setItem('tg_accounts', JSON.stringify(next));
    socket.emit('register_user', newProf);
  };
  const updateTheme = (t: AppTheme) => { setTheme(t); localStorage.setItem('tg_theme', JSON.stringify(t)); };

  const openDirectChat = (peerName: string, peerUsername: string) => {
    if (!profile || peerUsername.toLowerCase() === profile.username.toLowerCase()) return;
    const roomId = 'dm_' + [profile.username.toLowerCase(), peerUsername.toLowerCase()].sort().join('_');
    setChats((prev) => prev.some((c) => c.id === roomId) ? prev : [{ id: roomId, title: peerName, type: 'dm', peerUsername, avatarColor: theme.accent, initials: peerName.slice(0, 2).toUpperCase(), messages: [] }, ...prev]);
    setActiveId(roomId); socket.emit('get_history', roomId);
  };

  useEffect(() => {
    if (!profile) return;
    socket.emit('register_user', profile); socket.emit('get_history', 'friends');
    socket.on('room_history', ({ roomId, messages }: { roomId: string; messages: Message[] }) => setChats((prev) => prev.map((c) => (c.id === roomId ? { ...c, messages: messages.map((m) => ({ ...m, sender: m.senderUsername === profile.username ? 'me' : 'other' })) } : c))));
    socket.on('receive_message', ({ roomId, msg }: { roomId: string; msg: Message }) => setChats((prev) => prev.some((c) => c.id === roomId) ? prev.map((c) => (c.id === roomId ? { ...c, messages: [...c.messages, { ...msg, sender: 'other' }] } : c)) : [{ id: roomId, title: msg.senderName || 'Друг', type: 'dm', peerUsername: msg.senderUsername, avatarColor: theme.accent, initials: (msg.senderName || 'Д').slice(0, 2).toUpperCase(), messages: [{ ...msg, sender: 'other' }] }, ...prev]));
    socket.on('incoming_call', ({ fromUsername, fromName, offer }) => setCallState({ peerName: fromName || fromUsername, peerUsername: fromUsername, isIncoming: true, offer }));
    return () => { socket.off('room_history'); socket.off('receive_message'); socket.off('incoming_call'); };
  }, [profile]);

  const sendPayload = (partial: Partial<Message>) => {
    if (!profile) return;
    const newMsg: Message = { id: Date.now().toString(), sender: 'me', senderName: profile.name, senderUsername: profile.username, senderColor: profile.nameColor, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), ...partial };
    setChats((prev) => prev.map((c) => (c.id === activeId ? { ...c, messages: [...c.messages, newMsg] } : c)));
    if (activeId !== 'saved') socket.emit('send_message', { roomId: activeId, msg: newMsg });
  };

  const handleCreateRoom = (title: string, desc: string, avatarUrl: string) => {
    const id = (createMode === 'channel' ? 'chn_' : 'grp_') + Date.now();
    setChats([{ id, title, type: createMode || 'group', description: desc, avatarUrl, avatarColor: theme.accent, initials: title.slice(0, 2).toUpperCase(), messages: [] }, ...chats]);
    setActiveId(id); socket.emit('get_history', id);
  };

  const handleLogout = () => { localStorage.removeItem('tg_profile'); setProfile(null); setSettingsOpen(false); };

  const onlyLetters = (val: string) => val.replace(/[^a-zA-Z\u0400-\u04FF-]/g, '');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, '');
    if (!firstName.trim()) { setRegError('Укажи имя (только буквы)!'); return; }
    if (digits.length !== 11 || !digits.startsWith('7')) { setRegError('Введи корректный номер РФ: +7 (XXX) XXX-XX-XX'); return; }
    if (!userInput.trim() || !/^[a-zA-Z0-9_]{3,20}$/.test(userInput)) { setRegError('Username: от 3 символов, только английские буквы, цифры и _'); return; }
    setRegError('');
    const fullName = lastName.trim() ? `${firstName.trim()} ${lastName.trim()}` : firstName.trim();
    updateProfile({ name: fullName, username: userInput.toLowerCase(), phone: phoneInput, bio: '', birthday: '', music: '', nameColor: '#9B111E', avatarUrl: googleAvatar });
  };

  if (!profile) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A0A0A', fontFamily: 'sans-serif' }}>
        <form onSubmit={handleRegister} style={{ backgroundColor: '#141414', padding: '28px', borderRadius: '16px', width: '360px', color: '#fff', border: '1px solid #222', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: theme.accent, fontSize: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>✈</div>
          <h2 style={{ margin: '0 0 6px', textAlign: 'center' }}>Регистрация</h2>
          <GoogleAuthBtn onSuccess={(g) => { setFirstName(g.firstName); setLastName(g.lastName); setUserInput(g.username); setGoogleAvatar(g.avatarUrl); }} />
          <div style={{ textAlign: 'center', fontSize: '12px', color: '#666' }}>или заполни вручную</div>
          <input style={{ padding: '11px', borderRadius: '10px', border: '1px solid #2A2A2A', backgroundColor: '#1E1E1E', fontSize: '14px', color: '#fff' }} placeholder="1. Имя (только буквы) *" value={firstName} onChange={(e) => setFirstName(onlyLetters(e.target.value))} />
          <input style={{ padding: '11px', borderRadius: '10px', border: '1px solid #2A2A2A', backgroundColor: '#1E1E1E', fontSize: '14px', color: '#fff' }} placeholder="2. Фамилия (необязательно)" value={lastName} onChange={(e) => setLastName(onlyLetters(e.target.value))} />
          <input style={{ padding: '11px', borderRadius: '10px', border: '1px solid #2A2A2A', backgroundColor: '#1E1E1E', fontSize: '14px', color: '#fff' }} placeholder="3. +7 (900) 000-00-00 *" value={phoneInput} onChange={(e) => setPhoneInput(formatRuPhone(e.target.value))} />
          <input style={{ padding: '11px', borderRadius: '10px', border: '1px solid #2A2A2A', backgroundColor: '#1E1E1E', fontSize: '14px', color: '#fff' }} placeholder="4. @username (только англ. буквы) *" value={userInput} onChange={(e) => setUserInput(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())} />
          {regError && <div style={{ color: '#E53935', fontSize: '12px', textAlign: 'center' }}>{regError}</div>}
          <button type="submit" style={{ padding: '12px', borderRadius: '10px', border: 'none', backgroundColor: theme.accent, color: '#fff', fontSize: '15px', fontWeight: 600, cursor: 'pointer', marginTop: '4px' }}>Продолжить</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', fontFamily: 'sans-serif', overflow: 'hidden', zoom: `${theme.uiScale}%` }}>
      {profileOpen && <ProfileModal profile={profile} hidePhone={theme.hidePhone} onSave={updateProfile} onClose={() => setProfileOpen(false)} darkMode={darkMode} />}
      {settingsOpen && <SettingsModal profile={profile} chats={chats} theme={theme} onChangeTheme={updateTheme} onOpenProfile={() => setProfileOpen(true)} onLogout={handleLogout} onClose={() => setSettingsOpen(false)} darkMode={darkMode} />}
      {createMode && <CreateRoomModal mode={createMode} onCreate={handleCreateRoom} onClose={() => setCreateMode(null)} darkMode={darkMode} accent={theme.accent} />}
      {infoOpen && <ChatInfoModal chat={activeChat} messages={activeChat.messages} onUpdateChat={(u) => setChats((prev) => prev.map((c) => (c.id === u.id ? { ...c, ...u } : c)))} onClearHistory={() => setChats((prev) => prev.map((c) => (c.id === activeId ? { ...c, messages: [] } : c)))} onCall={() => activeChat.peerUsername && setCallState({ peerName: activeChat.title, peerUsername: activeChat.peerUsername, isIncoming: false })} onClose={() => setInfoOpen(false)} darkMode={darkMode} accent={theme.accent} />}
      {callState && <CallModal socket={socket} myUsername={profile.username} peerName={callState.peerName} peerUsername={callState.peerUsername} isIncoming={callState.isIncoming} incomingOffer={callState.offer} onClose={() => setCallState(null)} />}

      <Sidebar profile={profile} accounts={accounts} theme={theme} darkMode={darkMode} chats={chats} activeId={activeId} onSelectChat={setActiveId} onOpenDirect={openDirectChat} onSwitchAccount={updateProfile} onLogout={handleLogout} onOpenProfile={() => setProfileOpen(true)} onOpenSettings={() => setSettingsOpen(true)} onOpenCreate={setCreateMode} onToggleDark={() => setDarkMode(!darkMode)} />
      <ChatArea chat={activeChat} theme={theme} darkMode={darkMode} rightPanelOpen={rightPanelOpen} text={text} setText={setText} onToggleRightPanel={() => setRightPanelOpen(!rightPanelOpen)} onOpenInfo={() => setInfoOpen(true)} onOpenDirect={openDirectChat} onStartCall={() => activeChat.peerUsername && setCallState({ peerName: activeChat.title, peerUsername: activeChat.peerUsername, isIncoming: false })} onSendPayload={sendPayload} onToggleReaction={(id) => setChats((prev) => prev.map((c) => (c.id === activeId ? { ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, reaction: m.reaction ? undefined : '\u{2764}\u{FE0F}' } : m)) } : c)))} />
      {rightPanelOpen && <RightMediaPanel onSelectEmoji={(em) => setText((t) => t + em)} onSendSticker={(url) => sendPayload({ imageUrl: url })} onClose={() => setRightPanelOpen(false)} darkMode={darkMode} accent={theme.accent} />}
    </div>
  );
}