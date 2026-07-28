/**
 * MilestonePager — 里程碑详情页尾导航（milestone-detail.md §3）
 * 横向双卡「← 上一个 / 下一个 →」（编号 + 标题 + 一句话变化）；
 * M06 页尾两卡之间插入 axis-mark 小标记（暗示站在中轴上）。
 * 末尾「回到人生地图，看这个位置 →」（/map?m=mXX，朱砂）。
 */
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Map } from 'lucide-react';
import { milestones } from '@/data';
import type { Milestone } from '@/data/types';
import { cn } from '@/lib/utils';

function PagerCard({ target, dir }: { target: Milestone; dir: 'prev' | 'next' }) {
  return (
    <Link
      to={`/milestones/${target.slug}`}
      className={cn(
        'group flex flex-1 flex-col gap-1 rounded-card border border-line bg-paper-2 p-5',
        'transition-[transform,border-color,box-shadow] duration-200 ease-enter',
        'hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift',
        dir === 'next' && 'items-end text-right',
      )}
    >
      <span className="flex items-center gap-1.5 font-sans text-[12.5px] tracking-[0.06em] text-ink-3">
        {dir === 'prev' && <ArrowLeft size={13} strokeWidth={1.5} aria-hidden />}
        {target.id}
        {dir === 'next' && <ArrowRight size={13} strokeWidth={1.5} aria-hidden />}
      </span>
      <span
        className={cn(
          'font-serif text-[19px] font-semibold text-ink transition-colors duration-200 group-hover:text-cinnabar',
          target.id === 'M06' && 'text-cinnabar',
        )}
      >
        {target.title}
      </span>
      <span className="line-clamp-2 text-[13px] leading-[1.7] text-ink-3">{target.summary}</span>
    </Link>
  );
}

export default function MilestonePager({ current }: { current: Milestone }) {
  const idx = milestones.findIndex((m) => m.id === current.id);
  const prev = idx > 0 ? milestones[idx - 1] : null;
  const next = idx < milestones.length - 1 ? milestones[idx + 1] : null;
  const isM06 = current.id === 'M06';

  return (
    <motion.nav
      aria-label="上一个 / 下一个里程碑"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.48, ease: [0.22, 0.61, 0.36, 1] }}
      className="mt-16"
    >
      <div className={cn('flex flex-col items-stretch gap-4 sm:flex-row', isM06 && 'sm:gap-8')}>
        {prev ? <PagerCard target={prev} dir="prev" /> : <span className="flex-1" aria-hidden />}
        {isM06 && (
          <span aria-hidden className="flex items-center justify-center">
            <img src={`${import.meta.env.BASE_URL}axis-mark.svg`} alt="" className="h-16 w-auto sm:h-24" loading="lazy" />
          </span>
        )}
        {next ? <PagerCard target={next} dir="next" /> : <span className="flex-1" aria-hidden />}
      </div>
      <div className="mt-8 text-center">
        <Link
          to={`/map?m=${current.id.toLowerCase()}`}
          className="link-grow inline-flex items-center gap-1.5 font-sans text-[14px] text-cinnabar"
        >
          <Map size={15} strokeWidth={1.5} aria-hidden />
          回到人生地图，看这个位置 →
        </Link>
      </div>
    </motion.nav>
  );
}
