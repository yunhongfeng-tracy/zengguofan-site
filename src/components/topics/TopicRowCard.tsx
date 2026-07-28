/**
 * TopicRowCard — 专题卡行式变体（topics.md §3 / topic-detail.md §5）
 * 桌面单行布局（约 120px 高）：左 8px 分类色竖条（hover 加宽至 10px）+ 编号；
 * 中部问句标题 + 引子一行截断 + 案例阶段小 chips；右侧关联里程碑小圆点（已读金棕态）、
 * 已读标签、收藏按钮与箭头。
 *
 *   <TopicRowCard topic={topic} />
 */
import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import type { Topic } from '@/data';
import FavoriteButton from '@/components/FavoriteButton';
import MilestoneNode from '@/components/MilestoneNode';
import { useReadProgress } from '@/hooks/useReadProgress';
import { CATEGORY_DOT } from '@/lib/category';
import { cn } from '@/lib/utils';

export default function TopicRowCard({ topic, className }: { topic: Topic; className?: string }) {
  const { isRead } = useReadProgress();
  const read = isRead(topic.id);
  const stages = Array.from(new Set(topic.caseStudies.map((c) => c.stage))).slice(0, 3);

  return (
    <Link
      to={`/topics/${topic.slug}`}
      className={cn(
        'group relative flex items-stretch overflow-hidden rounded-card bg-paper-2 shadow-lift',
        'transition-[box-shadow] duration-200 hover:shadow-lift-hover',
        className,
      )}
    >
      {/* 左：分类色竖条（hover 加宽 8→10px） */}
      <span
        aria-hidden
        className="w-2 shrink-0 transition-[width] duration-200 group-hover:w-2.5"
        style={{ background: CATEGORY_DOT[topic.category] }}
      />

      <div className="flex min-w-0 flex-1 items-center gap-4 px-4 py-5 md:gap-6 md:px-5">
        {/* 编号 */}
        <span className="hidden w-12 shrink-0 font-sans text-[12.5px] tracking-[0.06em] text-ink-3 sm:block">
          {topic.id}
        </span>

        {/* 中：问句 + 引子 + 阶段 chips */}
        <div className="min-w-0 flex-1">
          <h3 className="mb-1 flex items-center gap-2 font-serif text-[17px] font-semibold leading-[1.5] text-ink transition-colors duration-200 group-hover:text-cinnabar md:text-[21px]">
            <span className="truncate">{topic.title}</span>
            {read && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-tag bg-teal-soft/25 px-1.5 py-0.5 font-sans text-[12px] font-normal text-teal">
                已读
              </span>
            )}
          </h3>
          <p className="mb-2 truncate text-[15px] leading-[1.6] text-ink-2">{topic.question}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              aria-hidden
              className="inline-block size-2 rounded-full"
              style={{ background: CATEGORY_DOT[topic.category] }}
            />
            <span className="mr-1 font-sans text-[12px] tracking-[0.04em] text-ink-3">
              {topic.category}
            </span>
            {stages.map((s) => (
              <span
                key={s}
                className="rounded-tag border border-line px-1.5 py-0.5 font-sans text-[12px] text-ink-3"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* 右：里程碑小圆点 + 收藏 + 箭头 */}
        <div className="flex shrink-0 items-center gap-1 md:gap-1.5">
          <span className="hidden items-center gap-1 sm:flex">
            {topic.milestoneIds.map((mid) => (
              <MilestoneNode
                key={mid}
                id={mid}
                size={20}
                state={isRead(mid) ? 'visited' : 'default'}
                aria-label={mid}
              />
            ))}
          </span>
          <FavoriteButton id={topic.id} />
          <ArrowRight
            size={18}
            strokeWidth={1.5}
            aria-hidden
            className="text-ink-3 transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-cinnabar"
          />
        </div>
      </div>
    </Link>
  );
}

/** 已读勾标记（供列表右侧小圆点说明使用） */
export function ReadCheck({ className }: { className?: string }) {
  return <Check size={13} strokeWidth={2} aria-hidden className={cn('text-gold-deep', className)} />;
}
