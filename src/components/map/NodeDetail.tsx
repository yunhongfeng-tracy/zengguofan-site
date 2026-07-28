/**
 * NodeDetail — 节点详情内容（map.md §7，桌面通栏面板 / 移动展开卡共用）
 *
 * 三栏（移动单列）：
 * 1. 节点编号 + 标题 + 年份 + 关键词 chips
 * 2. 「一句话变化」+ 前后对照一组（迷你版，两行）
 * 3. 关联专题 chips + 「进入里程碑详情 →」朱砂文字按钮
 */
import { Link } from 'react-router';
import { ArrowRight, X } from 'lucide-react';
import { getMilestone, topicsOfMilestone } from '@/data';
import { DESKTOP_NODES } from './geometry';

interface NodeDetailProps {
  id: string;
  onClose?: () => void;
  compact?: boolean; // 移动端卡片内嵌（无关闭按钮、无三栏）
  hideHeader?: boolean; // 卡片已含标题时省略左栏
}

export default function NodeDetail({ id, onClose, compact = false, hideHeader = false }: NodeDetailProps) {
  const m = getMilestone(id);
  const node = DESKTOP_NODES.find((n) => n.id === id);
  if (!m) return null;
  const related = topicsOfMilestone(id).slice(0, 3);
  const after = m.adjustments[0] ?? null;

  return (
    <div className={compact ? 'flex flex-col gap-4' : 'grid gap-8 md:grid-cols-[1fr_1.4fr_1fr]'}>
      {/* 左：编号 + 标题 + 年份 + 关键词 */}
      {!hideHeader && (
        <div>
          <div className="mb-1.5 flex items-baseline gap-2.5">
            <span className="font-sans text-[13px] font-bold tracking-[0.06em] text-cinnabar">{m.id}</span>
            <h3 className="font-serif text-[21px] font-semibold leading-[1.5] text-ink">{m.title}</h3>
            {node && <span className="tnum font-sans text-[12.5px] text-ink-3">{node.years}</span>}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {m.adjustmentKeywords.slice(0, 3).map((k) => (
              <span key={k} className="rounded-tag bg-paper-3 px-2 py-0.5 font-sans text-[12px] text-ink-2">
                {k}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 中：一句话变化 + 前后对照一组 */}
      <div>
        <p className="mb-3 font-serif text-[19px] font-semibold leading-[1.5] text-ink">{m.summary}</p>
        <div className="space-y-2.5">
          <div className="border-l-[3px] border-teal pl-3">
            <span className="mb-0.5 block font-sans text-[11.5px] tracking-[0.04em] text-ink-3">原来的自己</span>
            <p className="line-clamp-3 text-[14px] leading-[1.75] text-ink-2">{m.formerSelf}</p>
          </div>
          {after && (
            <div className="border-l-[3px] border-cinnabar pl-3">
              <span className="mb-0.5 block font-sans text-[11.5px] tracking-[0.04em] text-ink-3">后来的做法</span>
              <p className="line-clamp-3 text-[14px] leading-[1.75] text-ink">{after}</p>
            </div>
          )}
        </div>
      </div>

      {/* 右：关联专题 + 详情链接 */}
      <div className="flex flex-col items-start gap-3">
        {related.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {related.map((t) => (
              <Link
                key={t.id}
                to={`/topics/${t.slug}`}
                className="rounded-tag border border-line-strong px-2 py-1 font-sans text-[12px] text-teal transition-colors hover:border-teal hover:bg-[rgba(93,109,107,.06)]"
              >
                {t.id} {t.title.length > 12 ? `${t.title.slice(0, 12)}…` : t.title}
              </Link>
            ))}
          </div>
        )}
        <Link
          to={`/milestones/${m.slug}`}
          className="link-grow inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-cinnabar"
        >
          进入里程碑详情 <ArrowRight size={15} strokeWidth={1.5} aria-hidden />
        </Link>
        {onClose && !compact && (
          <button
            type="button"
            onClick={onClose}
            className="mt-auto inline-flex items-center gap-1 font-sans text-[12.5px] text-ink-3 transition-colors hover:text-cinnabar"
          >
            <X size={13} strokeWidth={1.5} aria-hidden /> 收起（Esc）
          </button>
        )}
      </div>
    </div>
  );
}
