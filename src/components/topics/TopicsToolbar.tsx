/**
 * TopicsToolbar — 课题列表工具栏（topics.md §2）
 * sticky top 64px；左：分类 FilterChip（全部 + 四类色点）；
 * 右：关键词搜索框（240→320px 聚焦扩展，「/」快捷键聚焦）+「只看收藏」「只看未读」Switch。
 * 状态全部由父组件通过 props 受控（URL query 同步在 TopicsPage 处理）。
 */
import { useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import FilterChip from '@/components/FilterChip';
import { Switch } from '@/components/ui/switch';
import { TOPIC_CATEGORIES } from '@/data';
import type { TopicCategory } from '@/data/types';
import { CATEGORY_DOT } from '@/lib/category';
import { cn } from '@/lib/utils';

interface TopicsToolbarProps {
  cat: TopicCategory | null; // 当前分类（null = 全部）
  onCatChange: (cat: TopicCategory | null) => void;
  query: string;
  onQueryChange: (q: string) => void;
  favOnly: boolean;
  onFavOnlyChange: (v: boolean) => void;
  unreadOnly: boolean;
  onUnreadOnlyChange: (v: boolean) => void;
}

export default function TopicsToolbar({
  cat,
  onCatChange,
  query,
  onQueryChange,
  favOnly,
  onFavOnlyChange,
  unreadOnly,
  onUnreadOnlyChange,
}: TopicsToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // 「/」快捷键聚焦搜索框。
  // 注意：Navbar 在 window 冒泡阶段监听「/」打开全站搜索；这里用捕获阶段拦截并阻止传播，
  // 使本页聚焦行为优先（不修改共享组件）。
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        e.preventDefault();
        e.stopPropagation();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return (
    <div className="sticky top-16 z-40 border-b border-line bg-paper/95 backdrop-blur-[8px]">
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 md:px-8">
        {/* 左：分类筛选 */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="按分类筛选">
          <FilterChip active={cat === null} onClick={() => onCatChange(null)}>
            全部
          </FilterChip>
          {TOPIC_CATEGORIES.map((c) => (
            <FilterChip
              key={c}
              active={cat === c}
              dot={CATEGORY_DOT[c]}
              onClick={() => onCatChange(cat === c ? null : c)}
            >
              {c}
            </FilterChip>
          ))}
        </div>

        {/* 右：搜索 + 开关 */}
        <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          <div
            className={cn(
              'relative w-full transition-[width] duration-300 ease-enter sm:w-60',
              'focus-within:sm:w-80',
            )}
          >
            <Search
              size={15}
              strokeWidth={1.5}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="搜索问题或关键词…"
              aria-label="搜索专题（快捷键 /）"
              className="h-9 w-full rounded-card border border-line-strong bg-paper pl-9 pr-3 font-sans text-[13px] text-ink placeholder:text-ink-3 focus:border-cinnabar focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 font-sans text-[12.5px] text-ink-2">
            <Switch checked={favOnly} onCheckedChange={onFavOnlyChange} aria-label="只看收藏" />
            只看收藏
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 font-sans text-[12.5px] text-ink-2">
            <Switch checked={unreadOnly} onCheckedChange={onUnreadOnlyChange} aria-label="只看未读" />
            只看未读
          </label>
        </div>
      </div>
    </div>
  );
}
