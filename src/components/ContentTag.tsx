/**
 * ContentTag — 内容分层标签（design.md §6.3，全局一级组件）
 * 五种内容层：原书摘录 / 事实概括 / 编辑解读 / 延伸思考 / 实践建议。
 * 小字号标签 + 3px 左边线 + 克制底色，整块 padding 16px 20px，圆角 0 6px 6px 0。
 *
 *   <ContentTag layer="excerpt" source="第3章 · PDF p.45">…摘录…</ContentTag>
 *   <ContentTag layer="action" actionId="T02-a1">…建议…</ContentTag>  // 带"我已完成"勾选
 */
import type { ReactNode } from 'react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export type ContentLayer = 'excerpt' | 'fact' | 'interpretation' | 'reflection' | 'action';

const LAYER_META: Record<
  ContentLayer,
  { label: string; border: string; dot: string; bg?: string }
> = {
  excerpt: { label: '原书摘录', border: 'var(--gold-deep)', dot: 'var(--gold-deep)', bg: 'var(--paper-3)' },
  fact: { label: '事实概括', border: 'var(--line-strong)', dot: 'var(--ink-3)' },
  interpretation: { label: '编辑解读', border: 'var(--teal)', dot: 'var(--teal)', bg: 'rgba(93,109,107,.06)' },
  reflection: { label: '延伸思考', border: 'var(--ink-3)', dot: 'var(--ink-3)' },
  action: { label: '实践建议', border: 'var(--cinnabar)', dot: 'var(--cinnabar)', bg: 'rgba(164,52,42,.05)' },
};

interface ContentTagProps {
  layer: ContentLayer;
  /** 摘录来源，如「第3章 · PDF p.45」 */
  source?: string;
  /** 实践建议的持久化 id（勾选"我已完成"存入 localStorage） */
  actionId?: string;
  className?: string;
  children: ReactNode;
}

const DONE_KEY = 'zgf:actions-done';

function readDone(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(DONE_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export default function ContentTag({ layer, source, actionId, className, children }: ContentTagProps) {
  const meta = LAYER_META[layer];
  const [done, setDone] = useState(() => (actionId ? readDone().includes(actionId) : false));

  const toggleDone = () => {
    if (!actionId) return;
    const cur = readDone();
    const next = cur.includes(actionId) ? cur.filter((x) => x !== actionId) : [...cur, actionId];
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(next));
    } catch {
      /* 静默 */
    }
    setDone(next.includes(actionId));
  };

  return (
    <section
      className={cn('rounded-r-card py-4 pl-5 pr-5', className)}
      style={{ borderLeft: `3px solid ${meta.border}`, background: meta.bg ?? 'transparent' }}
    >
      <header className="mb-2 flex items-center gap-2 font-sans text-[12.5px] font-medium tracking-[0.06em] text-ink-2">
        <span aria-hidden className="inline-block size-2" style={{ background: meta.dot }} />
        {meta.label}
        {source && <span className="ml-auto font-normal text-ink-3">{source}</span>}
      </header>
      <div className="text-[15px] leading-[1.85] text-ink">{children}</div>
      {layer === 'action' && actionId && (
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 font-sans text-[12.5px] text-ink-2">
          <input
            type="checkbox"
            checked={done}
            onChange={toggleDone}
            className="size-4 cursor-pointer"
            style={{ accentColor: 'var(--cinnabar)' }}
          />
          {done ? '已完成' : '我已完成'}
        </label>
      )}
    </section>
  );
}
