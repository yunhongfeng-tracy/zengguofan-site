/**
 * SearchOverlay — 全站搜索（design.md §6.7 / §7 关键词搜索）
 * 全屏遮罩（paper 96% + blur），顶部大输入框（serif 24px），实时结果分两组（专题/里程碑），
 * 键盘 ↑↓ 导航、Enter 跳转、Esc 关闭；无结果时显示建议关键词。输入 ≥1 字即匹配（中文包含匹配）。
 *
 *   const [open, setOpen] = useState(false)
 *   <SearchOverlay open={open} onClose={() => setOpen(false)} />
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { topics, milestones } from '@/data';
import { cn } from '@/lib/utils';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

interface Hit {
  kind: 'topic' | 'milestone';
  id: string;
  title: string;
  sub: string;
  to: string;
}

const SUGGESTIONS = ['坚持', '冲突', '权力', '局限', '立志', '悔悟'];

function searchAll(kw: string): Hit[] {
  const out: Hit[] = [];
  for (const t of topics) {
    if (t.title.includes(kw) || t.question.includes(kw)) {
      out.push({ kind: 'topic', id: t.id, title: t.title, sub: t.category, to: `/topics/${t.slug}` });
    }
  }
  for (const m of milestones) {
    if (
      m.title.includes(kw) ||
      m.summary.includes(kw) ||
      [...m.situationKeywords, ...m.mindsetKeywords, ...m.adjustmentKeywords].some((k) => k.includes(kw))
    ) {
      out.push({ kind: 'milestone', id: m.id, title: m.title, sub: m.period.split('，')[0], to: `/milestones/${m.slug}` });
    }
  }
  return out;
}

/** 内层面板：仅在 open 时挂载，状态随打开自然重置 */
function OverlayPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [rawCursor, setRawCursor] = useState(0);
  const navigate = useNavigate();

  const hits = useMemo<Hit[]>(() => {
    const kw = q.trim();
    return kw ? searchAll(kw) : [];
  }, [q]);

  const cursor = Math.min(rawCursor, Math.max(0, hits.length - 1));

  const go = (hit: Hit) => {
    onClose();
    navigate(hit.to);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setRawCursor((c) => Math.min(c + 1, hits.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setRawCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === 'Enter' && hits[cursor]) {
      go(hits[cursor]);
    }
  };

  const topicHits = hits.filter((h) => h.kind === 'topic');
  const milestoneHits = hits.filter((h) => h.kind === 'milestone');

  const renderGroup = (label: string, group: Hit[], offset: number) =>
    group.length > 0 && (
      <div role="group" aria-label={label} className="mb-6">
        <div className="mb-2 font-sans text-[12.5px] tracking-[0.1em] text-ink-3">{label}</div>
        <ul className="divide-y divide-line border-t border-line">
          {group.map((h, i) => {
            const idx = offset + i;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => go(h)}
                  onMouseEnter={() => setRawCursor(idx)}
                  className={cn(
                    'flex w-full items-baseline gap-3 px-2 py-3 text-left transition-colors duration-150',
                    cursor === idx ? 'bg-paper-2' : 'bg-transparent',
                  )}
                >
                  <span className="shrink-0 font-sans text-[12px] text-ink-3">{h.id}</span>
                  <span className="font-serif text-[17px] text-ink">{h.title}</span>
                  <span className="ml-auto shrink-0 font-sans text-[12px] text-ink-3">{h.sub}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="全站搜索"
      className="fixed inset-0 z-[80] overflow-y-auto bg-paper/95 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onKeyDown={onKeyDown}
    >
      <div className="mx-auto w-full max-w-[720px] px-6 pb-24 pt-20 md:pt-28">
        <div className="mb-10 flex items-center gap-3 border-b border-line-strong pb-4">
          <Search size={22} strokeWidth={1.5} className="shrink-0 text-ink-3" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setRawCursor(0);
            }}
            placeholder="输入一个问题、一个词……"
            aria-label="搜索专题与里程碑"
            className="w-full bg-transparent font-serif text-[24px] text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭搜索"
            className="shrink-0 rounded-tag p-2 text-ink-3 transition-colors hover:text-ink"
          >
            <X size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>

        {q.trim() && hits.length === 0 && (
          <div>
            <p className="mb-4 text-[15px] text-ink-2">没有找到「{q.trim()}」相关的内容。</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans text-[12.5px] text-ink-3">可以试试：</span>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQ(s);
                    setRawCursor(0);
                  }}
                  className="rounded-full border border-line-strong px-3 py-1 font-sans text-[12.5px] text-ink-2 transition-colors hover:border-cinnabar hover:text-cinnabar"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {renderGroup('课题专题', topicHits, 0)}
        {renderGroup('人生里程碑', milestoneHits, topicHits.length)}

        <p className="mt-8 font-sans text-[12px] text-ink-3">↑↓ 选择 · Enter 打开 · Esc 关闭</p>
      </div>
    </motion.div>
  );
}

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  return <AnimatePresence>{open && <OverlayPanel onClose={onClose} />}</AnimatePresence>;
}
