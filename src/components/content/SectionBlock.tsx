/**
 * SectionBlock — 里程碑详情 14 段统一模板的区块壳
 * H2（28/24px serif 600）+ 锚点 id（供右侧 sticky 目录跳转），进入视口上浮 24px（480ms，一次）。
 */
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SectionBlockProps {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}

export default function SectionBlock({ id, title, children, className }: SectionBlockProps) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={cn('scroll-mt-24', className)}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.48, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <h2
          id={`${id}-h`}
          className="mb-5 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
        >
          {title}
        </h2>
        {children}
      </motion.div>
    </section>
  );
}
