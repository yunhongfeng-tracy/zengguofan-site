/**
 * FontSizeControl — 正文字号切换（topic-detail.md §1 元信息行）
 * 三档 15 / 17 / 19px，持久化 `zgf:font-size`；A− / A+ 步进。
 *
 *   const [fs, setFs] = useTopicFontSize();
 *   <FontSizeControl value={fs} onChange={setFs} />
 */
import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const LEVELS = [15, 17, 19] as const;
const KEY = 'zgf:font-size';
const EVENT = 'zgf:font-size-changed';

function read(): number {
  try {
    const v = parseInt(localStorage.getItem(KEY) || '', 10);
    return LEVELS.includes(v as (typeof LEVELS)[number]) ? v : 17;
  } catch {
    return 17;
  }
}

export function useTopicFontSize(): [number, (v: number) => void] {
  const [fs, setFs] = useState<number>(read);

  useEffect(() => {
    const sync = () => setFs(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const set = useCallback((v: number) => {
    try {
      localStorage.setItem(KEY, String(v));
    } catch {
      /* 静默 */
    }
    window.dispatchEvent(new CustomEvent(EVENT));
  }, []);

  return [fs, set];
}

interface FontSizeControlProps {
  value: number;
  onChange: (v: number) => void;
  className?: string;
}

export default function FontSizeControl({ value, onChange, className }: FontSizeControlProps) {
  const idx = LEVELS.indexOf(value as (typeof LEVELS)[number]);
  const cur = idx === -1 ? 1 : idx;

  const btn = (delta: number, label: string, disabled: boolean) => (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(LEVELS[cur + delta])}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-tag border border-line-strong font-sans text-[13px] text-ink-2 transition-colors duration-200',
        disabled ? 'cursor-not-allowed opacity-40' : 'hover:border-cinnabar hover:text-cinnabar',
      )}
    >
      {label}
    </button>
  );

  return (
    <span className={cn('inline-flex items-center gap-1', className)} role="group" aria-label="正文字号">
      {btn(-1, 'A−', cur === 0)}
      <span className="w-8 text-center font-sans text-[12px] text-ink-3 tnum" aria-live="polite">
        {value}px
      </span>
      {btn(1, 'A+', cur === LEVELS.length - 1)}
    </span>
  );
}
