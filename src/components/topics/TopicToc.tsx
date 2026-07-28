/**
 * TopicToc — 专题详情页右栏目录（topic-detail.md §4）
 * 桌面：sticky top 96px，「本页结构」七节锚点，scrollspy 当前节朱砂 2px 左竖线；
 * 目录下方：收藏 + 标记已读 + 返回课题列表。
 * 移动端（TopicTocBar）：页头下可展开横条（details/summary）。
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import type { Topic } from '@/data';
import FavoriteButton from '@/components/FavoriteButton';
import { MarkReadButton } from '@/components/ReadingProgress';
import { cn } from '@/lib/utils';

export const TOPIC_SECTIONS = [
  { id: 'problem', label: '这个问题是什么' },
  { id: 'mistakes', label: '我们通常怎样误解它' },
  { id: 'case-chain', label: '他怎样走过这个问题' },
  { id: 'limits', label: '他的做法什么时候不适用' },
  { id: 'actions', label: '如果你正面对这个问题' },
  { id: 'reflection', label: '留给你' },
  { id: 'sources', label: '来源' },
] as const;

function useScrollSpy() {
  const [active, setActive] = useState<string>(TOPIC_SECTIONS[0].id);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      let current: string = TOPIC_SECTIONS[0].id;
      for (const s of TOPIC_SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 140) current = s.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return active;
}

function TocList({ active, onNavigate }: { active: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {TOPIC_SECTIONS.map((s) => {
        const isActive = active === s.id;
        return (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={onNavigate}
              aria-current={isActive ? 'location' : undefined}
              className={cn(
                'block border-l-2 py-1.5 pl-3 font-sans text-[13px] leading-[1.6] transition-colors duration-200',
                isActive
                  ? 'border-cinnabar text-ink'
                  : 'border-transparent text-ink-3 hover:text-ink-2',
              )}
            >
              {s.label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** 桌面右栏（sticky） */
export default function TopicToc({ topic }: { topic: Topic }) {
  const active = useScrollSpy();

  return (
    <aside className="sticky top-24 hidden w-60 shrink-0 self-start lg:block" aria-label="本页目录">
      <p className="mb-3 font-sans text-[12.5px] font-medium tracking-[0.08em] text-ink-3">
        本页结构
      </p>
      <nav aria-label="页内锚点">
        <TocList active={active} />
      </nav>
      <div className="mt-6 flex flex-col items-start gap-3 border-t border-line pt-5">
        <span className="inline-flex items-center gap-1 font-sans text-[13px] text-ink-2">
          <FavoriteButton id={topic.id} />
          收藏本专题
        </span>
        <MarkReadButton contentId={topic.id} />
        <Link
          to="/topics"
          className="link-grow inline-flex items-center gap-1.5 font-sans text-[13px] text-ink-2 hover:text-cinnabar"
        >
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden />
          返回课题列表
        </Link>
      </div>
    </aside>
  );
}

/** 移动端：页头下可展开横条 */
export function TopicTocBar() {
  const active = useScrollSpy();
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-8 rounded-card border border-line bg-paper-2 lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 font-sans text-[13px] text-ink-2"
      >
        本页结构
        <ChevronDown
          size={15}
          strokeWidth={1.5}
          aria-hidden
          className={cn('transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      {open && (
        <nav aria-label="页内锚点" className="border-t border-line px-4 py-3">
          <TocList active={active} onNavigate={() => setOpen(false)} />
        </nav>
      )}
    </div>
  );
}
