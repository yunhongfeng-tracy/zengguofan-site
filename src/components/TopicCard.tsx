/**
 * TopicCard — 专题卡（design.md §6.5）
 * paper-2 底、padding 24px；顶部分类色点 + 专题编号；中部读者问句 + 引子（2 行截断）；
 * 底部关联里程碑缩略节点 + 收藏/已读图标。hover：translateY(-2px) + 阴影 + 顶部 2px 朱砂线生长。
 *
 *   <TopicCard topic={topic} />   // topic 来自 @/data
 */
import { Link } from 'react-router';
import { Check } from 'lucide-react';
import type { Topic } from '@/data';
import FavoriteButton from '@/components/FavoriteButton';
import MilestoneNode from '@/components/MilestoneNode';
import { useReadProgress } from '@/hooks/useReadProgress';
import { CATEGORY_DOT } from '@/lib/category';
import { cn } from '@/lib/utils';

export default function TopicCard({ topic, className }: { topic: Topic; className?: string }) {
  const { isRead } = useReadProgress();
  const read = isRead(topic.id);

  return (
    <Link
      to={`/topics/${topic.slug}`}
      className={cn(
        'group relative block overflow-hidden rounded-card bg-paper-2 p-6 shadow-lift',
        'transition-[transform,box-shadow] duration-200 ease-enter hover:-translate-y-0.5 hover:shadow-lift-hover',
        className,
      )}
    >
      {/* 顶部 2px 朱砂线自左生长 */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-cinnabar transition-transform duration-300 ease-enter group-hover:scale-x-100"
      />
      <div className="mb-3 flex items-center gap-2 font-sans text-[12.5px] tracking-[0.06em]">
        <span
          aria-hidden
          className="inline-block size-2 rounded-full"
          style={{ background: CATEGORY_DOT[topic.category] }}
        />
        <span className="text-ink-2">{topic.category}</span>
        <span className="ml-auto text-ink-3">{topic.id}</span>
      </div>
      <h3 className="mb-2 font-serif text-[19px] font-semibold leading-[1.5] text-ink transition-colors duration-200 group-hover:text-cinnabar">
        {topic.title}
      </h3>
      <p className="mb-4 line-clamp-2 text-[15px] leading-[1.85] text-ink-2">{topic.question}</p>
      <div className="flex items-center gap-1.5">
        {topic.milestoneIds.map((mid) => (
          <MilestoneNode key={mid} id={mid} size={20} aria-label={mid} />
        ))}
        <span className="ml-auto inline-flex items-center gap-1">
          {read && (
            <span className="inline-flex items-center gap-1 font-sans text-[12px] text-gold-deep">
              <Check size={13} strokeWidth={2} aria-hidden />
              已读
            </span>
          )}
          <FavoriteButton id={topic.id} />
        </span>
      </div>
    </Link>
  );
}
