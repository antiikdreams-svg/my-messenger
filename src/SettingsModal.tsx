import { tr } from './i18n';
import { useState, useRef } from 'react';
import { X, ArrowLeft, Search, QrCode, Palette, Lock, Folder, Globe, Eye, Zap, LogOut, Check, ImagePlus, Trash2, Plus } from 'lucide-react';
import { type UserProfile } from './ProfileModal';

export interface CustomFolder {
  id: string;
  name: string;
  chatIds: string[];
}

export interface AppTheme {
  wallpaper: string;
  customBgImage?: string;
  accent: string;
  surfaceBg: string;
  fontSize: number;
  uiScale: number;
  lang: string;
  sounds: boolean;
  hideOnline: boolean;
  hidePhone: boolean;
  doubleClickAction: 'react' | 'reply';
  showFolders: boolean;
  folders: CustomFolder[];
  lowPower: boolean;
  privacyWhoPhone: 'Все' | 'Мои контакты' | 'Никто';
  privacyWhoCall: 'Все' | 'Мои контакты' | 'Никто';
  privacyWhoForward: 'Все' | 'Никто';
  twoFactorPass: string;
  autoDelete: 'Выкл' | '24 часа' | '7 дней';
}

interface Props {
  profile: UserProfile;
  chats: { id: string; title: string }[];
  theme: AppTheme;
  onChangeTheme: (t: AppTheme) => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  onClose: () => void;
  darkMode: boolean;
}

export const WALLPAPERS = [
  { name: 'Dark Cherry (AyuGram)', value: 'radial-gradient(circle at top right, #2B090C 0%, #0A0A0A 70%)', accent: '#9B111E', surface: '#121212' },
  { name: 'Ночной космос', value: 'linear-gradient(135deg, #0E1621 0%, #17212B 100%)', accent: '#3390EC', surface: '#17212B' },
  { name: 'Классика Telegram', value: 'linear-gradient(135deg, #D5E6C3 0%, #98C38A 50%, #C6DFA4 100%)', accent: '#3390EC', surface: '#17212B' },
  { name: 'Фиолетовая ночь', value: 'linear-gradient(135deg, #1D1135 0%, #3B1E54 100%)', accent: '#A18CD1', surface: '#161122' },
];

export const LANGUAGES = [
  { code: 'ru', name: 'Русский', native: 'Русский' },
  { code: 'fun', name: 'Сергограм (Рофл)', native: 'Рофл-пак' },
  { code: 'en', name: 'English', native: 'Английский' },
  { code: 'uk', name: 'Українська', native: 'Украинский' },
  { code: 'kk', name: 'Қазақша', native: 'Казахский' },
  { code: 'be', name: 'Беларуская', native: 'Белорусский' },
  { code: 'de', name: 'Deutsch', native: 'Немецкий' },
  { code: 'es', name: 'Español', native: 'Испанский' },
  { code: 'ar', name: 'العربية', native: 'Арабский' },
];

const ACCENTS = ['#9B111E', '#3390EC', '#4FAE4E', '#A18CD1', '#E56555', '#F5A623'];
export default function SettingsModal({ profile, chats, theme, onChangeTheme, onOpenProfile, onLogout, onClose, darkMode }: Props) {
  const [subPage, setSubPage] = useState<'main' | 'appearance' | 'folders' | 'privacy' | 'lang' | 'power' | 'qr'>('main');
  const [query, setQuery] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [selectedChatIds, setSelectedChatIds] = useState<string[]>([]);
  const bgFileRef = useRef<HTMLInputElement>(null);

  const bg = darkMode ? theme.surfaceBg : '#FFFFFF';
  const cardBg = darkMode ? '#1C1C1C' : '#F4F4F5';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';
  const t = (k: string) => tr(theme.lang, k);
  const currentLang = LANGUAGES.find((l) => l.code === theme.lang) || LANGUAGES[0];

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader(); r.readAsDataURL(f);
    r.onload = () => onChangeTheme({ ...theme, customBgImage: r.result as string });
  };

  const addFolder = () => {
    if (!newFolderName.trim()) return;
    const f = { id: 'fld_' + Date.now(), name: newFolderName.trim(), chatIds: selectedChatIds };
    onChangeTheme({ ...theme, showFolders: true, folders: [...(theme.folders || []), f] });
    setNewFolderName(''); setSelectedChatIds([]);
  };

  const removeFolder = (id: string) => {
    onChangeTheme({ ...theme, folders: (theme.folders || []).filter((f) => f.id !== id) });
  };

  const toggleChatInFolder = (cid: string) => {
    setSelectedChatIds((prev) => prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]);
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '430px', maxHeight: '88vh', overflowY: 'auto', backgroundColor: bg, color: textCol, borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', padding: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          {subPage !== 'main' ? (
            <button onClick={() => setSubPage('main')} style={{ background: 'transparent', border: 'none', color: textCol, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '17px', fontWeight: 700 }}><ArrowLeft size={20} /> {t('back')}</button>
          ) : (
            <span style={{ fontWeight: 700, fontSize: '18px' }}>{t('settings')}</span>
          )}
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: subCol, cursor: 'pointer' }}><X size={22} /></button>
        </div>

        {subPage === 'qr' && (
          <div style={{ textAlign: 'center', padding: '20px 10px' }}>
            <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '20px', display: 'inline-block', marginBottom: '14px' }}><QrCode size={180} color="#000" /></div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: theme.accent }}>@{profile.username}</div>
          </div>
        )}

        {subPage === 'lang' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {LANGUAGES.map((l) => (
              <div key={l.code} onClick={() => onChangeTheme({ ...theme, lang: l.code })} style={{ backgroundColor: cardBg, padding: '11px 14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', border: theme.lang === l.code ? `1px solid ${theme.accent}` : 'none' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{l.name}</div>
                  <div style={{ fontSize: '12px', color: subCol }}>{l.native}</div>
                </div>
                {theme.lang === l.code && <Check size={18} color={theme.accent} />}
              </div>
            ))}
          </div>
        )}
        {subPage === 'folders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div style={{ backgroundColor: cardBg, padding: '12px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Показывать панель папок</span>
              <input type="checkbox" checked={theme.showFolders} onChange={(e) => onChangeTheme({ ...theme, showFolders: e.target.checked })} style={{ width: '18px', height: '18px', accentColor: theme.accent }} />
            </div>

            <div style={{ backgroundColor: cardBg, padding: '12px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: theme.accent }}>Создать новую папку</div>
              <input placeholder="Название папки (например: Друзья, Учёба)..." value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #333', backgroundColor: bg, color: textCol, fontSize: '13px' }} />
              <div style={{ fontSize: '12px', color: subCol }}>Выберите чаты/контакты для этой папки:</div>
              <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {chats.map((c) => (
                  <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedChatIds.includes(c.id)} onChange={() => toggleChatInFolder(c.id)} style={{ accentColor: theme.accent }} />
                    <span>{c.title}</span>
                  </label>
                ))}
              </div>
              <button onClick={addFolder} style={{ padding: '8px', borderRadius: '8px', border: 'none', backgroundColor: theme.accent, color: '#fff', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><Plus size={16} /> Добавить папку</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '12px', color: subCol }}>Мои папки (нажми корзину, чтобы удалить):</div>
              {(theme.folders || []).map((f) => (
                <div key={f.id} style={{ backgroundColor: cardBg, padding: '10px 12px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div><div style={{ fontWeight: 600 }}>{f.name}</div><div style={{ fontSize: '11px', color: subCol }}>Чатов: {f.chatIds.length}</div></div>
                  <button onClick={() => removeFolder(f.id)} style={{ background: 'transparent', border: 'none', color: '#E53935', cursor: 'pointer' }}><Trash2 size={17} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {subPage === 'privacy' && (
          <div style={{ backgroundColor: cardBg, padding: '14px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Скрывать номер телефона в профиле</span>
              <input type="checkbox" checked={theme.hidePhone} onChange={(e) => onChangeTheme({ ...theme, hidePhone: e.target.checked })} style={{ width: '17px', height: '17px', accentColor: theme.accent }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Скрывать время захода (Невидимка)</span>
              <input type="checkbox" checked={theme.hideOnline} onChange={(e) => onChangeTheme({ ...theme, hideOnline: e.target.checked })} style={{ width: '17px', height: '17px', accentColor: theme.accent }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Кто видит мой номер</span>
              <select value={theme.privacyWhoPhone || 'Никто'} onChange={(e) => onChangeTheme({ ...theme, privacyWhoPhone: e.target.value as any })} style={{ backgroundColor: bg, color: theme.accent, border: 'none', padding: '4px 8px', borderRadius: '6px' }}>
                <option>Все</option><option>Мои контакты</option><option>Никто</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Кто может мне звонить</span>
              <select value={theme.privacyWhoCall || 'Все'} onChange={(e) => onChangeTheme({ ...theme, privacyWhoCall: e.target.value as any })} style={{ backgroundColor: bg, color: theme.accent, border: 'none', padding: '4px 8px', borderRadius: '6px' }}>
                <option>Все</option><option>Мои контакты</option><option>Никто</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Пересылка сообщений</span>
              <select value={theme.privacyWhoForward || 'Все'} onChange={(e) => onChangeTheme({ ...theme, privacyWhoForward: e.target.value as any })} style={{ backgroundColor: bg, color: theme.accent, border: 'none', padding: '4px 8px', borderRadius: '6px' }}>
                <option>Все</option><option>Никто</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Автоудаление сообщений</span>
              <select value={theme.autoDelete || 'Выкл'} onChange={(e) => onChangeTheme({ ...theme, autoDelete: e.target.value as any })} style={{ backgroundColor: bg, color: theme.accent, border: 'none', padding: '4px 8px', borderRadius: '6px' }}>
                <option>Выкл</option><option>24 часа</option><option>7 дней</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Звуковые уведомления</span>
              <input type="checkbox" checked={theme.sounds} onChange={(e) => onChangeTheme({ ...theme, sounds: e.target.checked })} style={{ width: '17px', height: '17px', accentColor: theme.accent }} />
            </div>
          </div>
        )}
        {subPage === 'appearance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ backgroundColor: cardBg, padding: '14px', borderRadius: '12px' }}>
              <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '10px' }}>Темы оформления</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {WALLPAPERS.map((wp) => (
                  <div key={wp.name} onClick={() => onChangeTheme({ ...theme, wallpaper: wp.value, accent: wp.accent, surfaceBg: wp.surface, customBgImage: undefined })} style={{ height: '52px', borderRadius: '10px', background: wp.value, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: !theme.customBgImage && theme.wallpaper === wp.value ? `2px solid ${theme.accent}` : '1px solid #333' }}>
                    {!theme.customBgImage && theme.wallpaper === wp.value && <Check size={18} color="#fff" />}
                  </div>
                ))}
              </div>
              <input type="file" accept="image/*" ref={bgFileRef} onChange={handleBgUpload} style={{ display: 'none' }} />
              <button onClick={() => bgFileRef.current?.click()} style={{ marginTop: '10px', width: '100%', padding: '9px', borderRadius: '8px', border: `1px solid ${theme.accent}`, background: 'transparent', color: theme.accent, fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <ImagePlus size={16} /> Выбрать обои из файла (свои фото)
              </button>
            </div>
            <div style={{ backgroundColor: cardBg, padding: '14px', borderRadius: '12px' }}>
              <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '10px' }}>Акцентный цвет</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                {ACCENTS.map((c) => (
                  <div key={c} onClick={() => onChangeTheme({ ...theme, accent: c })} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: c, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: theme.accent === c ? '2px solid #fff' : 'none' }}>
                    {theme.accent === c && <Check size={16} color="#fff" />}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ backgroundColor: cardBg, padding: '14px', borderRadius: '12px' }}>
              <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>Действие по двойному клику на сообщение</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => onChangeTheme({ ...theme, doubleClickAction: 'react' })} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', backgroundColor: theme.doubleClickAction === 'react' ? theme.accent : '#2A2A2A', color: '#fff', fontSize: '13px', cursor: 'pointer' }}>Реакция ❤️</button>
                <button onClick={() => onChangeTheme({ ...theme, doubleClickAction: 'reply' })} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', backgroundColor: theme.doubleClickAction === 'reply' ? theme.accent : '#2A2A2A', color: '#fff', fontSize: '13px', cursor: 'pointer' }}>Ответ (Reply)</button>
              </div>
            </div>
          </div>
        )}

        {subPage === 'power' && (
          <div style={{ backgroundColor: cardBg, padding: '14px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
            <span>Режим энергосбережения</span>
            <input type="checkbox" checked={theme.lowPower} onChange={(e) => onChangeTheme({ ...theme, lowPower: e.target.checked })} style={{ width: '18px', height: '18px', accentColor: theme.accent }} />
          </div>
        )}

        {subPage === 'main' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: cardBg, padding: '12px', borderRadius: '12px' }}>
              <div onClick={() => { onClose(); onOpenProfile(); }} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: profile.avatarUrl ? `url(${profile.avatarUrl}) center/cover` : theme.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                  {!profile.avatarUrl && profile.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>{profile.name}</div>
                  <div style={{ fontSize: '12px', color: subCol }}>{theme.hidePhone ? 'Номер скрыт' : profile.phone}</div>
                  <div style={{ fontSize: '12px', color: theme.accent }}>@{profile.username}</div>
                </div>
              </div>
              <button onClick={() => setSubPage('qr')} style={{ background: 'transparent', border: 'none', color: theme.accent, cursor: 'pointer', padding: '6px' }}><QrCode size={22} /></button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: cardBg, padding: '8px 12px', borderRadius: '10px' }}>
              <Search size={16} color={subCol} />
              <input placeholder={t("searchSettings")} value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1, border: 'none', background: 'transparent', color: textCol, outline: 'none', fontSize: '14px' }} />
            </div>

            {[
              { id: 'appearance', icon: <Palette size={18} color={theme.accent} />, title: t('appearance') },
              { id: 'folders', icon: <Folder size={18} color="#F5A623" />, title: t('folders') },
              { id: 'privacy', icon: <Lock size={18} color="#4FAE4E" />, title: t('privacy') },
              { id: 'power', icon: <Zap size={18} color="#A18CD1" />, title: t('power') },
            ].filter(i => i.title.toLowerCase().includes(query.toLowerCase())).map((item) => (
              <button key={item.id} onClick={() => setSubPage(item.id as any)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 12px', borderRadius: '10px', border: 'none', backgroundColor: cardBg, color: textCol, fontSize: '14px', cursor: 'pointer', textAlign: 'left' }}>
                {item.icon} <span>{item.title}</span>
              </button>
            ))}

            <button onClick={() => setSubPage('lang')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 12px', borderRadius: '10px', border: 'none', backgroundColor: cardBg, color: textCol, fontSize: '14px', cursor: 'pointer' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><Globe size={18} color={theme.accent} /> {t('lang')}</span>
              <span style={{ color: theme.accent, fontWeight: 600 }}>{currentLang.name}</span>
            </button>

            <div style={{ backgroundColor: cardBg, padding: '11px 12px', borderRadius: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Eye size={18} color={subCol} /> {t('scale')}</span>
                <span style={{ color: theme.accent, fontWeight: 600 }}>{theme.uiScale}%</span>
              </div>
              <input type="range" min={85} max={125} step={5} value={theme.uiScale} onChange={(e) => onChangeTheme({ ...theme, uiScale: Number(e.target.value) })} style={{ width: '100%', accentColor: theme.accent }} />
            </div>

            <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 12px', borderRadius: '10px', border: 'none', backgroundColor: 'rgba(229, 57, 53, 0.15)', color: '#E53935', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
              <LogOut size={18} color="#E53935" /> {t('logout')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}