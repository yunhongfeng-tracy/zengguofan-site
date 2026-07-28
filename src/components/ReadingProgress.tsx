/**
 * ReadingProgress — 阅读进度（design.md §6.7 / §7）
 *
 * 导出两部分：
 * 1. <ReadingProgressBar contentId /> — 详情页顶部 2px 朱砂进度条（随滚动 scaleX），
 *    同步写入 zgf:progress；≥90% 时自动 Toast 提示标记已读。已挂载在 Navbar。
 * 2. <MarkReadButton contentId /> — 文末"标记已读"按钮（切换为"已读 ✓"）。
 *
 *   <MarkReadButton contentId="M06" />
 */
import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useReadProgress } from '@/hooks/useReadProgress';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';

export function ReadingProgressBar({ contentId }: { contentId: string }) {
  const { setProgress } = useReadProgress();
  const [ratio, setRatio] = useState(0);
  const promptedRef = useRef(false);

  useEffect(() => {
    promptedRef.current = false;
    let raf = 0;
    const measure = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const r = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      setRatio(r);
      setProgress(contentId, r);
      if (r >= 0.9 && !promptedRef.current) {
        promptedRef.current = true;
        toast('快读完了，可以在文末标记已读');
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    raf = requestAnimationFrame(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [contentId, setProgress]);

  return (
    <div aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-transparent">
      <div
        className="h-full origin-left bg-cinnabar"
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  );
}

export function MarkReadButton({ contentId, className }: { contentId: string; className?: string }) {
  const { isRead, toggleRead } = useReadProgress();
  const read = isRead(contentId);

  return (
    <button
      type="button"
      aria-pressed={read}
      onClick={() => {
        const now = toggleRead(contentId);
        toast(now ? '已标记为已读' : '已取消已读标记');
      }}
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-card border px-4 font-sans text-[13px] font-medium tracking-[0.04em] transition-colors duration-200',
        read
          ? 'border-gold text-gold-deep'
          : 'border-line-strong text-ink-2 hover:border-cinnabar hover:text-cinnabar',
        className,
      )}
    >
      {read && <Check size={15} strokeWidth={2} aria-hidden />}
      {read ? '已读' : '标记已读'}
    </button>
  );
}

export default MarkReadButton;
