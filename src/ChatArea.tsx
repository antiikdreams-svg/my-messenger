import { tr } from './i18n';
import React, { useState, useRef, useEffect } from 'react';
import { Search, Paperclip, Smile, Mic, Send, CheckCheck, Square, MoreVertical, Phone, Reply, X, PanelRight } from 'lucide-react';
import { type AppTheme } from './SettingsModal';
import { type Chat, type Message } from './Sidebar'; import { STICKER_PACK } from './RightMediaPanel';

interface Props {
  chat: Chat;
  theme: AppTheme;
  darkMode: boolean;
  rightPanelOpen: boolean;
  text: string;
  setText: React.Dispatch<React.SetStateAction<string>>;
  onToggleRightPanel: () => void;
  onOpenInfo: () => void;
  onOpenDirect: (name: string, username: string) => void;
  onStartCall: () => void;
  onSendPayload: (partial: Partial<Message>) => void;
  onToggleReaction: (msgId: string) => void;
}

export default function ChatArea({ chat, theme, darkMode, rightPanelOpen, text, setText, onToggleRightPanel, onOpenInfo, onOpenDirect, onStartCall, onSendPayload, onToggleReaction }: Props) {
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [chatSearch, setChatSearch] = useState('');
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [pinnedText, setPinnedText] = useState<string | null>('Добро пожаловать в клиент v4.0! Двойной клик по сообщению — реакция.');
  const [pendingLink, setPendingLink] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: theme.lowPower ? 'auto' : 'smooth' }); }, [chat.messages]);

  const bg = darkMode ? theme.surfaceBg : '#FFFFFF';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';
  const borderCol = darkMode ? '#1F1F1F' : '#E4E4E5';
  const chatBgStyle = theme.customBgImage ? { background: `url(${theme.customBgImage}) center/cover` } : { background: darkMode ? theme.wallpaper : 'linear-gradient(135deg, #D5E6C3 0%, #98C38A 50%, #C6DFA4 100%)' };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendPayload({ text: text.trim(), replyTo: replyingTo ? { senderName: replyingTo.sender === 'me' ? 'Вы' : (replyingTo.senderName || chat.title), text: replyingTo.text || (replyingTo.imageUrl ? 'Медиа' : 'Голосовое') } : undefined });
    setText(''); setReplyingTo(null);
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader(); r.readAsDataURL(f);
    r.onload = () => onSendPayload({ imageUrl: r.result as string });
    e.target.value = '';
  };

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream); mediaRecorderRef.current = rec; chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const r = new FileReader(); r.readAsDataURL(new Blob(chunksRef.current, { type: 'audio/webm' }));
        r.onloadend = () => onSendPayload({ audioUrl: r.result as string, audioDuration: `${Math.floor(recSeconds / 60)}:${(recSeconds % 60).toString().padStart(2, '0')}` });
        stream.getTracks().forEach((t) => t.stop());
      };
      rec.start(); setIsRecording(true); setRecSeconds(0);
      timerRef.current = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    } catch { alert('Микрофон работает только по https-ссылке!'); }
  };

  const stopRec = () => { if (mediaRecorderRef.current && isRecording) { mediaRecorderRef.current.stop(); setIsRecording(false); if (timerRef.current) clearInterval(timerRef.current); } };
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', ...chatBgStyle }}>
      {pendingLink && (
        <div onClick={() => setPendingLink(null)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '360px', backgroundColor: bg, color: textCol, borderRadius: '16px', padding: '22px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }}>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '10px' }}>Перейти по ссылке?</div>
            <div style={{ fontSize: '13px', color: subCol, wordBreak: 'break-all', marginBottom: '20px' }}>{pendingLink}</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '18px' }}>
              <button onClick={() => setPendingLink(null)} style={{ background: 'transparent', border: 'none', color: theme.accent, fontWeight: 600, cursor: 'pointer' }}>Отмена</button>
              <button onClick={() => { window.open(pendingLink, '_blank'); setPendingLink(null); }} style={{ background: 'transparent', border: 'none', color: theme.accent, fontWeight: 700, cursor: 'pointer' }}>Перейти</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ height: '56px', backgroundColor: bg, borderBottom: `1px solid ${borderCol}`, padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div onClick={onOpenInfo} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: chat.avatarUrl ? `url(${chat.avatarUrl}) center/cover` : chat.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600 }}>{!chat.avatarUrl && chat.initials}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '15px', color: textCol }}>{chat.title}</div>
            <div style={{ fontSize: '13px', color: theme.accent }}>{chat.peerUsername ? `@${chat.peerUsername}` : (theme.hideOnline ? 'был(а) недавно' : tr(theme.lang, 'online'))}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <button onClick={() => setChatSearchOpen(!chatSearchOpen)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><Search size={19} color={chatSearchOpen ? theme.accent : subCol} /></button>
          {chat.peerUsername && <button onClick={onStartCall} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><Phone size={20} color={theme.accent} /></button>}
          <button onClick={onToggleRightPanel} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><PanelRight size={20} color={rightPanelOpen ? theme.accent : subCol} /></button>
          <button onClick={onOpenInfo} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><MoreVertical size={20} color={subCol} /></button>
        </div>
      </div>

      {chatSearchOpen && (
        <div style={{ backgroundColor: bg, padding: '8px 16px', borderBottom: `1px solid ${borderCol}`, display: 'flex', gap: '8px' }}>
          <input autoFocus placeholder="Поиск по сообщениям..." value={chatSearch} onChange={(e) => setChatSearch(e.target.value)} style={{ flex: 1, background: 'transparent', border: 'none', color: textCol, outline: 'none', fontSize: '14px' }} />
          <button onClick={() => { setChatSearch(''); setChatSearchOpen(false); }} style={{ background: 'transparent', border: 'none', color: subCol, cursor: 'pointer' }}><X size={16} /></button>
        </div>
      )}

      {pinnedText && (
        <div style={{ backgroundColor: bg, padding: '6px 16px', borderBottom: `1px solid ${borderCol}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
          <div style={{ borderLeft: `3px solid ${theme.accent}`, paddingLeft: '10px' }}>
            <div style={{ fontWeight: 700, color: theme.accent, fontSize: '12px' }}>{tr(theme.lang, 'pinned')}</div>
            <div style={{ color: textCol }}>{pinnedText}</div>
          </div>
          <button onClick={() => setPinnedText(null)} style={{ background: 'transparent', border: 'none', color: subCol, cursor: 'pointer' }}><X size={15} /></button>
        </div>
      )}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ maxWidth: '760px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {chat.messages.filter((m) => !chatSearch || (m.text && m.text.toLowerCase().includes(chatSearch.toLowerCase()))).map((msg) => {
            const isMe = msg.sender === 'me';
            const bubbleBg = isMe ? (darkMode ? '#2B1215' : '#EEFFDE') : (darkMode ? '#181818' : '#FFFFFF');
            const isLink = msg.text && (msg.text.startsWith('http://') || msg.text.startsWith('https://'));
            return (
              <div key={msg.id} onDoubleClick={() => theme.doubleClickAction === 'react' ? onToggleReaction(msg.id) : setReplyingTo(msg)} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                <div style={{ maxWidth: '68%', padding: '8px 12px', borderRadius: '14px', backgroundColor: bubbleBg, color: textCol, boxShadow: '0 1px 2px rgba(0,0,0,0.2)', border: isMe && darkMode ? '1px solid #4A151B' : 'none' }}>
                  {!isMe && msg.senderName && (
                    <div onClick={() => msg.senderUsername && onOpenDirect(msg.senderName!, msg.senderUsername)} style={{ fontSize: '13px', fontWeight: 600, color: msg.senderColor || theme.accent, marginBottom: '2px', cursor: msg.senderUsername ? 'pointer' : 'default' }}>
                      {msg.senderName} {msg.senderUsername && <span style={{ opacity: 0.6, fontWeight: 400 }}>@{msg.senderUsername}</span>}
                    </div>
                  )}
                  {msg.replyTo && <div style={{ borderLeft: `2px solid ${theme.accent}`, paddingLeft: '8px', marginBottom: '4px', fontSize: '13px' }}><div style={{ fontWeight: 600, color: theme.accent }}>{msg.replyTo.senderName}</div><div>{msg.replyTo.text}</div></div>}
                  {msg.imageUrl?.startsWith('sticker:') ? (() => { const st = STICKER_PACK.find(s => 'sticker:' + s.id === msg.imageUrl); return st ? <div style={{ width: '150px', height: '140px', borderRadius: '18px', background: st.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px', marginBottom: '4px' }}><div style={{ fontSize: '56px' }}>{st.emoji}</div><div style={{ marginTop: '8px', backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '11px', fontWeight: 800, padding: '3px 10px', borderRadius: '10px' }}>{st.label}</div></div> : null; })() : msg.imageUrl ? <img src={msg.imageUrl} alt="Медиа" style={{ maxWidth: '240px', borderRadius: '10px', display: 'block', marginBottom: '4px' }} /> : msg.audioUrl ? <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><audio controls src={msg.audioUrl} style={{ height: '32px', maxWidth: '220px' }} /><span style={{ fontSize: '12px', opacity: 0.7 }}>{msg.audioDuration}</span></div> : isLink ? <span onClick={() => setPendingLink(msg.text!)} style={{ color: '#64B5F6', textDecoration: 'underline', cursor: 'pointer', wordBreak: 'break-all', fontSize: `${theme.fontSize}px` }}>{msg.text}</span> : <div style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap', fontSize: `${theme.fontSize}px` }}>{msg.text}</div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                    {msg.reaction ? <span style={{ backgroundColor: 'rgba(155,17,30,0.3)', padding: '1px 6px', borderRadius: '10px', fontSize: '12px' }}>{msg.reaction}</span> : <span />}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', opacity: 0.7 }}><span>{msg.time}</span>{isMe && <CheckCheck size={14} color={theme.accent} />}</div>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div style={{ padding: '8px 16px 16px', display: 'flex', justifyContent: 'center' }}>
        <div style={{ maxWidth: '760px', width: '100%' }}>
          {replyingTo && (
            <div style={{ backgroundColor: bg, color: textCol, padding: '8px 14px', borderTopLeftRadius: '14px', borderTopRightRadius: '14px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: `1px solid ${borderCol}` }}>
              <Reply size={18} color={theme.accent} /><div style={{ flex: 1, fontSize: '13px' }}><div style={{ fontWeight: 600, color: theme.accent }}>Ответ</div><div>{replyingTo.text || (replyingTo.imageUrl ? 'Медиа' : 'Голосовое')}</div></div>
              <button onClick={() => setReplyingTo(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} color={subCol} /></button>
            </div>
          )}
          <form onSubmit={handleSend} style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImage} style={{ display: 'none' }} />
            <div style={{ flex: 1, minHeight: '46px', borderRadius: '14px', backgroundColor: bg, display: 'flex', alignItems: 'center', padding: '8px 12px', gap: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
              <button type="button" onClick={onToggleRightPanel} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}><Smile size={22} color={rightPanelOpen ? theme.accent : subCol} /></button>
              {isRecording ? <div style={{ flex: 1, color: '#E53935', fontWeight: 600, fontSize: '15px' }}>● Запись... {recSeconds} сек.</div> : <textarea rows={1} style={{ flex: 1, border: 'none', outline: 'none', fontSize: '15px', backgroundColor: 'transparent', color: textCol, resize: 'none', maxHeight: '120px', fontFamily: 'inherit', lineHeight: '1.4' }} placeholder={tr(theme.lang, "message")} value={text} onChange={(e) => { setText(e.target.value); e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); e.currentTarget.style.height = 'auto'; } }} />}
              <button type="button" onClick={() => fileInputRef.current?.click()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}><Paperclip size={22} color={subCol} /></button>
            </div>
            {text.trim() ? <button type="submit" style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: theme.accent, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Send size={20} color="#fff" /></button> : isRecording ? <button type="button" onClick={stopRec} style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: '#E53935', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Square size={18} color="#fff" /></button> : <button type="button" onClick={startRec} style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: theme.accent, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Mic size={20} color="#fff" /></button>}
          </form>
        </div>
      </div>
    </div>
  );
}
