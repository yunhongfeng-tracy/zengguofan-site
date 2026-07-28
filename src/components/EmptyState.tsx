/**
 * EmptyState — 空态（design.md §6.7）
 * 灰青线性山路插画（empty-mountain.svg）+ 一句引导语 + 重置按钮。
 *
 *   <EmptyState message="当前筛选没有匹配的课题。" onReset={clearFilters} />
 */
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  message?: string;
  resetLabel?: string;
  onReset?: () => void;
  className?: string;
}

export default function EmptyState({
  message = '这里没有内容。换一个条件试试。',
  resetLabel = '重置筛选',
  onReset,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-5 py-16 text-center', className)}>
      <img src={`${import.meta.env.BASE_URL}empty-mountain.svg`} alt="" aria-hidden width={240} height={150} className="opacity-90" />
      <p className="max-w-[320px] text-[15px] leading-[1.85] text-ink-2">{message}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-9 items-center gap-2 rounded-card border border-line-strong px-4 font-sans text-[13px] text-ink-2 transition-colors duration-200 hover:border-cinnabar hover:text-cinnabar"
        >
          <RotateCcw size={14} strokeWidth={1.5} aria-hidden />
          {resetLabel}
        </button>
      )}
    </div>
  );
}
