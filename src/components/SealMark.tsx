/**
 * SealMark — 印章标记（design.md §6.7）
 * logo-seal.svg 的内联版本：朱砂方块内白文"悔"字篆刻变体，颜色随主题 token 切换（夜间反色）。
 * 用于 Navbar、首页大悔大悟段、M06 详情页头、页脚。尺寸 24/40/64。
 *
 *   <SealMark size={40} />
 */
import { cn } from '@/lib/utils';

export default function SealMark({ size = 24, className }: { size?: 24 | 40 | 64 | number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="悔字印章"
      className={cn('shrink-0', className)}
    >
      <path
        d="M9.6 8.4 H54.2 Q55.9 8.6 55.7 10.3 V53.9 Q55.5 55.6 53.8 55.4 H9.9 Q8.3 55.2 8.5 53.6 V10.2 Q8.7 8.6 9.6 8.4 Z"
        fill="var(--cinnabar)"
      />
      <g stroke="var(--paper)" strokeWidth="3.4" strokeLinecap="square" fill="none">
        <path d="M13.2 17.5 V22.5" />
        <path d="M13.2 28.5 V33.5" />
        <path d="M18.2 14 V50" />
        <path d="M37.5 10.5 L31.5 18" />
        <path d="M26.5 20.5 H51.5" />
        <path d="M30.5 26.5 H49.5 V49 H30.5 V26.5 Z" />
        <path d="M36.2 29.8 V34.4" />
        <path d="M43.8 29.8 V34.4" />
        <path d="M30.5 39 H49.5" />
      </g>
    </svg>
  );
}
