/**
 * KeywordGroups — 里程碑页头四组关键词 chips（处境 / 心态 / 发现 / 调整）
 * 组标签 sans 12.5px ink-3 + 色点；chips 3px 圆角小方块（非全圆角，全圆角仅用于筛选）。
 */
import type { Milestone } from '@/data/types';

const GROUPS: {
  key: 'situationKeywords' | 'mindsetKeywords' | 'discoveryKeywords' | 'adjustmentKeywords';
  label: string;
  dot: string;
}[] = [
  { key: 'situationKeywords', label: '处境', dot: 'var(--teal)' },
  { key: 'mindsetKeywords', label: '心态', dot: 'var(--ink-3)' },
  { key: 'discoveryKeywords', label: '发现', dot: 'var(--gold-deep)' },
  { key: 'adjustmentKeywords', label: '调整', dot: 'var(--cinnabar)' },
];

export default function KeywordGroups({ milestone }: { milestone: Milestone }) {
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {GROUPS.map((g) => (
        <div key={g.key}>
          <dt className="mb-2 flex items-center gap-1.5 font-sans text-[12.5px] font-medium tracking-[0.06em] text-ink-3">
            <span aria-hidden className="inline-block size-2" style={{ background: g.dot }} />
            {g.label}
          </dt>
          <dd className="flex flex-wrap gap-1.5">
            {milestone[g.key].map((kw) => (
              <span
                key={kw}
                className="rounded-tag border border-line-strong px-2.5 py-1 font-sans text-[12.5px] tracking-[0.04em] text-ink-2"
              >
                {kw}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
