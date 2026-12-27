import { Shuffle } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { AvatarConfig } from '@/lib/data/types';
import { cn } from '@/lib/utils';

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  skin: '#F3C6A5',
  hairStyle: 'short',
  hairColor: '#1E293B',
  expression: 'happy',
  accessory: 'none',
  shirtColor: '#059669',
  bgColor: '#FEF3C7',
};

const SKIN_TONES = [
  { label: 'Cerah', value: '#FDE0C8' },
  { label: 'Kuning Langsat', value: '#F3C6A5' },
  { label: 'Sawo Matang', value: '#D89B6C' },
  { label: 'Cokelat Hangat', value: '#B47448' },
  { label: 'Gelap', value: '#7C4B2B' },
  { label: 'Zaitun', value: '#E5B88B' },
];

const HAIR_STYLES: Array<{ value: AvatarConfig['hairStyle']; label: string }> = [
  { value: 'short', label: 'Pendek' },
  { value: 'side', label: 'Belah Samping' },
  { value: 'curly', label: 'Keriting' },
  { value: 'long', label: 'Panjang' },
  { value: 'hijab', label: 'Hijab' },
  { value: 'cap', label: 'Topi Sport' },
];

const HAIR_COLORS = ['#1E293B', '#5C3A21', '#B45309', '#059669', '#2563EB', '#DB2777'];

const EXPRESSIONS: Array<{ value: AvatarConfig['expression']; label: string }> = [
  { value: 'happy', label: 'Ceria' },
  { value: 'grin', label: 'Senyum Lebar' },
  { value: 'star', label: 'Bintang' },
  { value: 'cool', label: 'Keren' },
  { value: 'calm', label: 'Kalem' },
];

const ACCESSORIES: Array<{ value: AvatarConfig['accessory']; label: string }> = [
  { value: 'none', label: 'Polos' },
  { value: 'peci', label: 'Peci' },
  { value: 'glasses', label: 'Kacamata' },
  { value: 'sunglasses', label: 'Kacamata Hitam' },
  { value: 'crown', label: 'Mahkota' },
  { value: 'headphone', label: 'Headphone' },
];

const SHIRT_COLORS = ['#059669', '#0284C7', '#D97706', '#7C3AED', '#E11D48', '#1E1B4B'];
const BG_COLORS = ['#FEF3C7', '#D1FAE5', '#DBEAFE', '#FCE7F3', '#EDE9FE', '#FFEDD5'];

function AvatarSvg({ config, svgRef }: { config: AvatarConfig; svgRef?: React.RefObject<SVGSVGElement | null> }) {
  return (
    <svg ref={svgRef} viewBox="0 0 200 200" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="200" rx="100" fill={config.bgColor} />

      {/* Back Hair / Hijab */}
      {config.hairStyle === 'long' && (
        <path d="M52 88 C45 140 50 175 68 180 L132 180 C150 175 155 140 148 88 Z" fill={config.hairColor} />
      )}
      {config.hairStyle === 'hijab' && (
        <path d="M44 96 C44 45 156 45 156 96 L162 186 C140 198 60 198 38 186 Z" fill={config.hairColor} />
      )}

      {/* Shoulders / Shirt */}
      <path d="M36 196 C42 152 68 142 100 142 C132 142 158 152 164 196 Z" fill={config.shirtColor} />
      <rect x="86" y="126" width="28" height="24" rx="10" fill={config.skin} />

      {/* Ears */}
      {config.hairStyle !== 'hijab' && (
        <>
          <circle cx="54" cy="96" r="10" fill={config.skin} />
          <circle cx="146" cy="96" r="10" fill={config.skin} />
        </>
      )}

      {/* Head */}
      <rect x="56" y="48" width="88" height="92" rx="44" fill={config.skin} />

      {/* Front Hair */}
      {config.hairStyle === 'short' && (
        <path d="M54 84 C54 44 146 44 146 84 C135 66 65 66 54 84 Z" fill={config.hairColor} />
      )}
      {config.hairStyle === 'side' && (
        <path d="M54 86 C54 42 146 42 146 82 C130 62 96 72 54 86 Z" fill={config.hairColor} />
      )}
      {config.hairStyle === 'curly' && (
        <g fill={config.hairColor}>
          <circle cx="64" cy="56" r="16" />
          <circle cx="88" cy="48" r="18" />
          <circle cx="114" cy="48" r="18" />
          <circle cx="136" cy="56" r="16" />
          <circle cx="56" cy="72" r="12" />
          <circle cx="144" cy="72" r="12" />
        </g>
      )}
      {config.hairStyle === 'long' && (
        <path d="M54 82 C54 44 146 44 146 82 C128 64 72 64 54 82 Z" fill={config.hairColor} />
      )}
      {config.hairStyle === 'cap' && (
        <g>
          <path d="M54 76 C56 40 144 40 146 76 Z" fill={config.hairColor} />
          <path d="M52 74 Q105 64 162 78 Q125 84 52 74 Z" fill="#0F172A" opacity="0.85" />
        </g>
      )}

      {/* Cheeks */}
      <circle cx="72" cy="106" r="6" fill="#F43F5E" opacity="0.22" />
      <circle cx="128" cy="106" r="6" fill="#F43F5E" opacity="0.22" />

      {/* Eyes & Brows */}
      <path d="M72 80 Q80 76 88 80" stroke="#1E293B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <path d="M112 80 Q120 76 128 80" stroke="#1E293B" strokeWidth="2.8" fill="none" strokeLinecap="round" />

      {config.expression === 'star' ? (
        <g fill="#F59E0B" stroke="#1E293B" strokeWidth="1.5">
          <polygon points="80,85 83,91 89,91 84,95 86,101 80,97 74,101 76,95 71,91 77,91" />
          <polygon points="120,85 123,91 129,91 124,95 126,101 120,97 114,101 116,95 111,91 117,91" />
        </g>
      ) : config.expression === 'cool' ? (
        <g fill="#1E293B">
          <path d="M72 92 Q80 86 88 92" stroke="#1E293B" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="120" cy="92" r="5" />
        </g>
      ) : (
        <g fill="#1E293B">
          <circle cx="80" cy="92" r="5" />
          <circle cx="120" cy="92" r="5" />
          <circle cx="81.5" cy="90.5" r="1.5" fill="#FFFFFF" />
          <circle cx="121.5" cy="90.5" r="1.5" fill="#FFFFFF" />
        </g>
      )}

      {/* Mouth */}
      {config.expression === 'grin' ? (
        <path d="M84 112 Q100 128 116 112 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
      ) : config.expression === 'calm' ? (
        <path d="M88 115 Q100 120 112 115" stroke="#1E293B" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M84 112 Q100 124 116 112" stroke="#1E293B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      )}

      {/* Accessories */}
      {config.accessory === 'peci' && (
        <path d="M60 66 C60 40 140 40 140 66 Z" fill="#0F172A" />
      )}
      {config.accessory === 'glasses' && (
        <g stroke="#0F172A" strokeWidth="3" fill="rgba(255,255,255,0.25)">
          <circle cx="80" cy="92" r="13" />
          <circle cx="120" cy="92" r="13" />
          <line x1="93" y1="92" x2="107" y2="92" />
        </g>
      )}
      {config.accessory === 'sunglasses' && (
        <g fill="#0F172A">
          <rect x="65" y="83" width="30" height="18" rx="6" />
          <rect x="105" y="83" width="30" height="18" rx="6" />
          <line x1="95" y1="90" x2="105" y2="90" stroke="#0F172A" strokeWidth="3" />
        </g>
      )}
      {config.accessory === 'crown' && (
        <polygon
          points="70,56 76,34 90,48 100,28 110,48 124,34 130,56"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {config.accessory === 'headphone' && (
        <g>
          <path d="M50 96 C50 42 150 42 150 96" stroke="#334155" strokeWidth="6" fill="none" />
          <rect x="44" y="82" width="12" height="28" rx="6" fill="#059669" />
          <rect x="144" y="82" width="12" height="28" rx="6" fill="#059669" />
        </g>
      )}
    </svg>
  );
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function AvatarStudio({
  initialConfig,
  onSave,
  onCancel,
}: {
  initialConfig?: AvatarConfig;
  onSave: (dataUrl: string, config: AvatarConfig) => void;
  onCancel: () => void;
}) {
  const [config, setConfig] = useState<AvatarConfig>(initialConfig ?? DEFAULT_AVATAR_CONFIG);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const randomize = () => {
    setConfig({
      skin: pickRandom(SKIN_TONES).value,
      hairStyle: pickRandom(HAIR_STYLES).value,
      hairColor: pickRandom(HAIR_COLORS),
      expression: pickRandom(EXPRESSIONS).value,
      accessory: pickRandom(ACCESSORIES).value,
      shirtColor: pickRandom(SHIRT_COLORS),
      bgColor: pickRandom(BG_COLORS),
    });
  };

  const handleSave = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 256, 256);
        const pngDataUrl = canvas.toDataURL('image/png');
        URL.revokeObjectURL(url);
        onSave(pngDataUrl, config);
      } else {
        URL.revokeObjectURL(url);
      }
    };
    img.src = url;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2">
        <div className="h-32 w-32 overflow-hidden rounded-full shadow-lg ring-4 ring-emerald-500/30">
          <AvatarSvg config={config} svgRef={svgRef} />
        </div>
        <Button type="button" size="sm" variant="outline" onClick={randomize} className="rounded-full">
          <Shuffle className="h-3.5 w-3.5" />
          Acak Gaya Avatar
        </Button>
      </div>

      <div className="max-h-64 space-y-3 overflow-y-auto pr-1 text-xs">
        {/* Warna Kulit */}
        <div className="space-y-1.5">
          <p className="font-bold text-slate-700 dark:text-slate-200">Warna Kulit</p>
          <div className="flex flex-wrap gap-2">
            {SKIN_TONES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setConfig({ ...config, skin: s.value })}
                title={s.label}
                className={cn(
                  'h-7 w-7 rounded-full border-2 transition',
                  config.skin === s.value ? 'scale-110 border-emerald-600 ring-2 ring-emerald-400/50' : 'border-white shadow-xs',
                )}
                style={{ backgroundColor: s.value }}
              />
            ))}
          </div>
        </div>

        {/* Gaya Rambut / Hijab */}
        <div className="space-y-1.5">
          <p className="font-bold text-slate-700 dark:text-slate-200">Rambut / Hijab</p>
          <div className="flex flex-wrap gap-1.5">
            {HAIR_STYLES.map((st) => (
              <button
                key={st.value}
                type="button"
                onClick={() => setConfig({ ...config, hairStyle: st.value })}
                className={cn(
                  'rounded-full border px-2.5 py-1 font-semibold transition',
                  config.hairStyle === st.value
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300',
                )}
              >
                {st.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {HAIR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setConfig({ ...config, hairColor: c })}
                className={cn(
                  'h-6 w-6 rounded-full border-2 transition',
                  config.hairColor === c ? 'scale-110 border-emerald-600' : 'border-white shadow-xs',
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Ekspresi */}
        <div className="space-y-1.5">
          <p className="font-bold text-slate-700 dark:text-slate-200">Ekspresi Wajah</p>
          <div className="flex flex-wrap gap-1.5">
            {EXPRESSIONS.map((ex) => (
              <button
                key={ex.value}
                type="button"
                onClick={() => setConfig({ ...config, expression: ex.value })}
                className={cn(
                  'rounded-full border px-2.5 py-1 font-semibold transition',
                  config.expression === ex.value
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300',
                )}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Aksesoris */}
        <div className="space-y-1.5">
          <p className="font-bold text-slate-700 dark:text-slate-200">Aksesoris</p>
          <div className="flex flex-wrap gap-1.5">
            {ACCESSORIES.map((acc) => (
              <button
                key={acc.value}
                type="button"
                onClick={() => setConfig({ ...config, accessory: acc.value })}
                className={cn(
                  'rounded-full border px-2.5 py-1 font-semibold transition',
                  config.accessory === acc.value
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300',
                )}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Baju & Latar */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <p className="font-bold text-slate-700 dark:text-slate-200">Warna Baju</p>
            <div className="flex flex-wrap gap-1.5">
              {SHIRT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConfig({ ...config, shirtColor: c })}
                  className={cn(
                    'h-6 w-6 rounded-full border-2 transition',
                    config.shirtColor === c ? 'scale-110 border-slate-900 dark:border-white' : 'border-white shadow-xs',
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-slate-700 dark:text-slate-200">Latar Avatar</p>
            <div className="flex flex-wrap gap-1.5">
              {BG_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setConfig({ ...config, bgColor: c })}
                  className={cn(
                    'h-6 w-6 rounded-full border-2 transition',
                    config.bgColor === c ? 'scale-110 border-emerald-600' : 'border-white shadow-xs',
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="button" variant="emerald" onClick={handleSave}>
          Pakai Avatar Ini
        </Button>
      </div>
    </div>
  );
}
