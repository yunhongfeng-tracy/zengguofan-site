/**
 * ChapterRow — 章节导读的行卡 + 手风琴（chapters.md §3）
 * 行：章序号大数字（serif 700 28px gold-deep，hover 变朱砂）+ 章名 + 导读（≤3 行截断）
 *    + 本章里程碑/专题 chips + PDF 页码区间（按数据呈现，不修正第 9/10 章的页码顺序）。
 * 展开：小节列表 + 相关网站内容链接列。锚点 #ch-1 … #ch-17。
 */
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { getMilestone, getTopic } from '@/data';
import type { Chapter } from '@/data/types';
import { cn } from '@/lib/utils';

interface ChapterRowProps {
  chapter: Chapter;
  open: boolean;
  onToggle: () => void;
}

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

export default function ChapterRow({ chapter, open, onToggle }: ChapterRowProps) {
  const panelId = `ch-${chapter.order}-panel`;

  return (
    <article
      id={`ch-${chapter.order}`}
      className="group scroll-mt-24 border-b border-line transition-colors duration-200 hover:bg-paper-2"
    >
      <div className="flex flex-col gap-3 px-3 py-5 md:flex-row md:items-start md:gap-6 md:px-4">
        {/* 主按钮区：序号 + 章名 + 导读 + 页码（点击展开手风琴） */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-start gap-4 text-left md:gap-5"
        >
          <span
            aria-hidden
            className="tnum w-14 shrink-0 font-serif text-[28px] font-bold leading-[1.2] text-gold-deep transition-colors duration-200 group-hover:text-cinnabar"
          >
            {chapter.order}
          </span>
          <span className="min-w-0 flex-1">
            <span className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-serif text-[20px] font-semibold leading-[1.4] text-ink">
                {chapter.title}
              </span>
              <span className="tnum font-sans text-[12.5px] tracking-[0.04em] text-ink-3">
                PDF p.{chapter.pdfPageStart}–{chapter.pdfPageEnd}
              </span>
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                aria-hidden
                className={cn(
                  'ml-auto shrink-0 self-center text-ink-3 transition-transform duration-300',
                  open && 'rotate-180',
                )}
              />
            </span>
            <span className="line-clamp-3 block text-[15px] leading-[1.85] text-ink-2">
              {chapter.intro}
            </span>
          </span>
        </button>

        {/* 右侧 chips：里程碑 / 专题（独立链接，不嵌在按钮里） */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 pl-[72px] md:w-40 md:flex-col md:items-end md:pl-0 md:pt-1">
          {chapter.milestoneIds.map((mid) => {
            const m = getMilestone(mid);
            return m ? (
              <Link
                key={mid}
                to={`/milestones/${m.slug}`}
                className={cn(
                  'rounded-tag border border-line-strong px-2 py-0.5 font-sans text-[12px] tracking-[0.04em] text-ink-2',
                  'transition-colors duration-200 hover:border-cinnabar hover:text-cinnabar',
                  mid === 'M06' && 'border-cinnabar text-cinnabar',
                )}
              >
                {mid} {m.title}
              </Link>
            ) : null;
          })}
          {chapter.topicIds.map((tid) => {
            const t = getTopic(tid);
            return t ? (
              <Link
                key={tid}
                to={`/topics/${t.slug}`}
                className="rounded-tag border border-line px-2 py-0.5 font-sans text-[12px] tracking-[0.04em] text-ink-3 transition-colors duration-200 hover:border-cinnabar hover:text-cinnabar"
              >
                {tid}
              </Link>
            ) : null;
          })}
        </div>
      </div>

      {/* 手风琴展开区：小节列表 + 相关网站内容链接 */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.3, ease: EASE },
              opacity: { duration: 0.25, delay: open ? 0.15 : 0 },
            }}
            className="overflow-hidden"
          >
            <div className="grid gap-6 px-3 pb-6 pl-[76px] pr-4 md:grid-cols-2 md:pl-[100px]">
              <div>
                <h4 className="mb-2 font-sans text-[12.5px] font-medium tracking-[0.06em] text-ink-3">
                  本章小节
                </h4>
                <ul className="space-y-1.5">
                  {chapter.sections.map((s) => (
                    <li key={s} className="flex items-start gap-2 text-[14px] leading-[1.7] text-ink-2">
                      <span aria-hidden className="mt-[9px] inline-block size-1.5 shrink-0 bg-gold-deep" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 font-sans text-[12.5px] font-medium tracking-[0.06em] text-ink-3">
                  本站相关内容
                </h4>
                <ul className="space-y-1.5">
                  {chapter.milestoneIds.map((mid) => {
                    const m = getMilestone(mid);
                    return m ? (
                      <li key={mid}>
                        <Link
                          to={`/milestones/${m.slug}`}
                          className="link-grow font-sans text-[13.5px] text-cinnabar"
                        >
                          {mid} {m.title} →
                        </Link>
                      </li>
                    ) : null;
                  })}
                  {chapter.topicIds.map((tid) => {
                    const t = getTopic(tid);
                    return t ? (
                      <li key={tid}>
                        <Link
                          to={`/topics/${t.slug}`}
                          className="link-grow font-sans text-[13.5px] text-ink-2"
                        >
                          {tid} {t.title} →
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
