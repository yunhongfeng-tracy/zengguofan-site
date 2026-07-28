/**
 * BeforeAfter — 前后对照版式（design.md §6.6，里程碑详情核心组件）
 * 桌面双栏：左「原来的自己」（灰青边线 + Undo2），右「后来的做法」（朱砂边线 + ArrowRight），
 * 中间竖向虚线 + 圆形 ⇄ 转换符号；移动上下堆叠。允许"没有变化"（"这一点没有变"，灰青弱化）。
 *
 *   <BeforeAfter rows={[
 *     { dimension: '应对冲突', before: '直言顶撞，据理力争', after: '先稳住局面，再徐徐图之' },
 *     { dimension: '作息节奏', before: '夜读至三更', after: null },  // null = 这一点没有变
 *   ]} />
 *
 * Animation：进入视口左栏先现（400ms）→ 虚线描绘（300ms）→ 右栏再现（400ms）。
 */
import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Undo2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BeforeAfterRow {
  dimension: string;
  before: string;
  after: string | null;
}

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

export default function BeforeAfter({ rows, className }: { rows: BeforeAfterRow[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduced = useReducedMotion();
  const show = reduced || inView;

  const colHeader = (icon: 'before' | 'after') => (
    <div
      className={cn(
        'mb-3 flex items-center gap-2 font-sans text-[12.5px] font-medium tracking-[0.06em]',
        icon === 'before' ? 'text-teal' : 'text-cinnabar',
      )}
    >
      {icon === 'before' ? (
        <Undo2 size={15} strokeWidth={1.5} aria-hidden />
      ) : (
        <ArrowRight size={15} strokeWidth={1.5} aria-hidden />
      )}
      {icon === 'before' ? '原来的自己' : '后来的做法'}
    </div>
  );

  return (
    <div ref={ref} className={cn('relative', className)}>
      <div className="grid gap-8 md:grid-cols-[1fr_48px_1fr] md:gap-0">
        {/* 左栏：原来的自己 */}
        <motion.div
          initial={false}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="border-l-[3px] border-teal pl-5"
        >
          {colHeader('before')}
          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={`b-${r.dimension}`}>
                <span className="mb-0.5 block font-sans text-[12.5px] tracking-[0.04em] text-ink-3">
                  {r.dimension}
                </span>
                <p className="text-[15px] leading-[1.85] text-ink-2">{r.before}</p>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* 中间：虚线 + ⇄ 转换符号 */}
        <div aria-hidden className="relative hidden md:block">
          <motion.div
            className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2"
            style={{
              backgroundImage: 'linear-gradient(var(--line-strong) 45%, transparent 45%)',
              backgroundSize: '1px 10px',
              transformOrigin: 'top',
            }}
            initial={false}
            animate={show ? { scaleY: 1 } : { scaleY: 0 }}
            transition={{ duration: 0.3, delay: 0.4, ease: EASE }}
          />
          <motion.span
            className="absolute left-1/2 top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-paper text-[13px] text-ink"
            initial={false}
            animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.3, delay: 0.55, ease: EASE }}
          >
            ⇄
          </motion.span>
        </div>
        {/* 移动端横虚线 */}
        <motion.div
          aria-hidden
          className="relative h-px md:hidden"
          style={{
            backgroundImage: 'linear-gradient(90deg, var(--line-strong) 45%, transparent 45%)',
            backgroundSize: '10px 1px',
            transformOrigin: 'left',
          }}
          initial={false}
          animate={show ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.3, delay: 0.4, ease: EASE }}
        >
          <span className="absolute left-1/2 top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-paper text-[13px] text-ink">
            ⇄
          </span>
        </motion.div>

        {/* 右栏：后来的做法 */}
        <motion.div
          initial={false}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.4, delay: 0.6, ease: EASE }}
          className="border-l-[3px] border-cinnabar pl-5"
        >
          {colHeader('after')}
          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={`a-${r.dimension}`}>
                <span className="mb-0.5 block font-sans text-[12.5px] tracking-[0.04em] text-ink-3">
                  {r.dimension}
                </span>
                {r.after === null ? (
                  <p className="text-[15px] leading-[1.85] text-teal">这一点没有变。</p>
                ) : (
                  <p className="text-[15px] leading-[1.85] text-ink">{r.after}</p>
                )}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
