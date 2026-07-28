/**
 * StickyToc — 里程碑详情右栏 sticky 目录（milestone-detail.md §2「右栏 sticky 目录」）
 * IntersectionObserver 追踪当前小节，当前项朱砂左边线；仅桌面显示。
 */
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface TocItem {
  id: string;
  label: string;
}

export default function StickyToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    const sections = items
      .map((it) => document.getElementById(it.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="本页目录" className="sticky top-24">
      <p className="mb-3 font-sans text-[12.5px] font-medium tracking-[0.08em] text-ink-3">
        本页目录
      </p>
      <ul className="space-y-1 border-l border-line">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={active === it.id ? 'location' : undefined}
              className={cn(
                '-ml-px block border-l-2 py-1 pl-3 font-sans text-[13px] leading-[1.5] transition-colors duration-200',
                active === it.id
                  ? 'border-cinnabar text-cinnabar'
                  : 'border-transparent text-ink-3 hover:text-ink',
              )}
            >
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
