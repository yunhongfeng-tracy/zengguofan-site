/**
 * FilterChip — 筛选药丸（design.md §6.7）
 * 全站唯一允许的全圆角元素（区分"筛选"与"内容"）。激活态朱砂底暖白字。
 *
 *   <FilterChip active={cat === c} onClick={() => setCat(c)}>自我与成长</FilterChip>
 *   可选 dot 色点：<FilterChip dot="var(--teal)" ...>（分类色点）
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  dot?: string; // CSS 颜色值，如 'var(--gold)'
  children: ReactNode;
}

export default function FilterChip({ active, dot, className, children, ...rest }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 font-sans text-[12.5px] font-medium tracking-[0.06em] transition-colors duration-200',
        active
          ? 'border-cinnabar bg-cinnabar text-paper'
          : 'border-line-strong bg-transparent text-ink-2 hover:border-cinnabar hover:text-cinnabar',
        className,
      )}
      {...rest}
    >
      {dot && (
        <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: dot }} />
      )}
      {children}
    </button>
  );
}
