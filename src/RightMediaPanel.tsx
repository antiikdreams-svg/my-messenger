import { useState } from 'react';
import { Search, X } from 'lucide-react';

interface Props {
  onSelectEmoji: (emoji: string) => void;
  onSendSticker: (stickerCode: string) => void;
  onClose: () => void;
  darkMode: boolean;
  accent: string;
}

const EMOJI_LIST = ['\u{1F600}','\u{1F602}','\u{1F970}','\u{1F60E}','\u{1F62D}','\u{1F621}','\u{1F44D}','\u{1F44E}','\u{2764}\u{FE0F}','\u{1F525}','\u{1F389}','\u{1F4A9}','\u{1F921}','\u{1F64F}','\u{1F91D}','\u{1F440}','\u{1F480}','\u{2728}','\u{1F3B5}','\u{1F680}','\u{1F608}','\u{1F974}','\u{1F92B}','\u{1FAE1}','\u{1FAE0}','\u{1FAF6}','\u{1F4AF}','\u{26A1}','\u{1F37A}','\u{1F3AE}'];

export const STICKER_PACK = [
  { id: 's1', tag: 'клоун', bg: 'linear-gradient(135deg, #3A0CA3, #7209B7)', emoji: '\u{1F921}', label: 'НУ ТЫ И КЛОУН' },
  { id: 's2', tag: 'смех', bg: 'linear-gradient(135deg, #D90429, #8D0801)', emoji: '\u{1F480}', label: 'УМЕР СО СМЕХУ' },
  { id: 's3', tag: 'база', bg: 'linear-gradient(135deg, #2B2D42, #1A1B26)', emoji: '\u{1F60E}', label: 'ВЫДАЛ БАЗУ' },
  { id: 's4', tag: 'огонь', bg: 'linear-gradient(135deg, #E85D04, #DC2F02)', emoji: '\u{1F525}', label: 'ПОЛНЫЙ РАЗНОС' },
  { id: 's5', tag: 'плак', bg: 'linear-gradient(135deg, #1D3557, #457B9D)', emoji: '\u{1F62D}', label: 'СДОХНИ ПЖ' },
  { id: 's6', tag: 'сердце', bg: 'linear-gradient(135deg, #9B111E, #590D22)', emoji: '\u{2764}\u{FE0F}', label: 'ОБНЯЛ ПРИПОДНЯЛ' },
];

export default function RightMediaPanel({ onSelectEmoji, onSendSticker, onClose, darkMode, accent }: Props) {
  const [tab, setTab] = useState<'emoji' | 'stickers'>('stickers');
  const [query, setQuery] = useState('');

  const bg = darkMode ? '#121212' : '#FFFFFF';
  const cardBg = darkMode ? '#1E1E1E' : '#F4F4F5';
  const textCol = darkMode ? '#F5F5F5' : '#000000';
  const subCol = darkMode ? '#888888' : '#707579';

  return (
    <div style={{ width: '310px', backgroundColor: bg, borderLeft: `1px solid ${darkMode ? '#222' : '#E4E4E5'}`, display: 'flex', flexDirection: 'column', height: '100%', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', borderBottom: `1px solid ${darkMode ? '#222' : '#E4E4E5'}`, padding: '10px 8px' }}>
        {(['emoji', 'stickers'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ background: 'transparent', border: 'none', color: tab === t ? accent : subCol, fontWeight: 700, fontSize: '14px', cursor: 'pointer', padding: '4px 12px', borderBottom: tab === t ? `2px solid ${accent}` : '2px solid transparent' }}>
            {t === 'emoji' ? 'Эмодзи' : 'Стикеры'}
          </button>
        ))}
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: subCol, cursor: 'pointer' }}><X size={18} /></button>
      </div>
      <div style={{ padding: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: cardBg, padding: '8px 12px', borderRadius: '10px' }}>
          <Search size={15} color={subCol} />
          <input placeholder="Поиск стикеров..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1, border: 'none', background: 'transparent', color: textCol, outline: 'none', fontSize: '13px' }} />
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 16px' }}>
        {tab === 'emoji' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}>
            {EMOJI_LIST.map((em) => (
              <button key={em} onClick={() => onSelectEmoji(em)} style={{ fontSize: '24px', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px' }}>{em}</button>
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            {STICKER_PACK.filter((s) => s.tag.includes(query.toLowerCase())).map((st) => (
              <div key={st.id} onClick={() => onSendSticker(`sticker:${st.id}`)} style={{ height: '125px', borderRadius: '16px', background: st.bg, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
                <div style={{ fontSize: '46px', lineHeight: 1.1 }}>{st.emoji}</div>
                <div style={{ marginTop: '8px', backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '3px 8px', borderRadius: '10px', textAlign: 'center' }}>{st.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
