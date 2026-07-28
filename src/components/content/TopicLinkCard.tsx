/**
 * TopicLinkCard — §11 关联专题 chip 卡（milestone-detail.md §11）
 * 编号 + 读者问句，点击跳专题详情；hover 左侧分类色条生长。
 */
import { Link } from 'react-router';
import type { Topic } from '@/data/types';
import { CATEGORY_DOT } from '@/lib/category';
import { cn } from '@/lib/utils';

export default function TopicLinkCard({ topic, className }: { topic: Topic; className?: string }) {
  return (
    <Link
      to={`/topics/${topic.slug}`}
      className={cn(
        'group relative block overflow-hidden rounded-card border border-line bg-paper-2 py-4 pl-5 pr-4',
        'transition-[transform,border-color,box-shadow] duration-200 ease-enter',
        'hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift',
        className,
      )}
    >
      {/* 左侧分类色条：hover 自上而下生长 */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 transition-transform duration-300 ease-enter group-hover:scale-y-100"
        style={{ background: CATEGORY_DOT[topic.category] }}
      />
      <div className="mb-1 flex items-center gap-2 font-sans text-[12.5px] tracking-[0.06em]">
        <span
          aria-hidden
          className="inline-block size-2 rounded-full"
          style={{ background: CATEGORY_DOT[topic.category] }}
        />
        <span className="text-ink-3">{topic.id}</span>
        <span className="text-ink-3">·</span>
        <span className="text-ink-2">{topic.category}</span>
      </div>
      <p className="font-serif text-[16px] font-semibold leading-[1.5] text-ink transition-colors duration-200 group-hover:text-cinnabar">
        {topic.title}
      </p>
    </Link>
  );
}
