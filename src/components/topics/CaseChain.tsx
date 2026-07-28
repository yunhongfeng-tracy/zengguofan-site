/**
 * CaseChain — 案例链：五步法纵向时间线（topic-detail.md §3.3）
 * 初始反应（墨）→ 失败反馈（灰青）→ 自我发现（朱砂，唯一，悔悟时刻，单次脉冲）
 * → 调整动作（金棕）→ 后续结果（墨，必含「代价：……」灰青小字行）。
 * 链内嵌入 1–2 个「原书摘录」ContentTag 块（第X章 · PDF p.xx 来源）；
 * 末尾固定「反复说明」行（灰青左边线）。链头里程碑 chip 跳里程碑详情。
 * Animation：进入视口竖线描绘 600ms → 五步 stagger 150ms 上浮；朱砂节点到位单次脉冲。
 *
 *   <CaseChain topic={topic} caseStudy={cs} />
 */
import { useRef } from 'react';
import { Link } from 'react-router';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import type { CaseStudy, Topic } from '@/data/types';
import { getMilestone } from '@/data';
import ContentTag from '@/components/ContentTag';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

interface Step {
  label: string;
  text: string;
  dot: string; // CSS 颜色
  pulse?: boolean;
}

export default function CaseChain({ topic, caseStudy: cs }: { topic: Topic; caseStudy: CaseStudy }) {
  const milestone = getMilestone(cs.milestoneId);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-12% 0px' });
  const reduced = useReducedMotion();
  const show = reduced || inView;

  const steps: Step[] = [
    { label: '初始反应', text: cs.initialApproach, dot: 'var(--ink)' },
    { label: '失败反馈', text: cs.failureFeedback, dot: 'var(--teal)' },
    { label: '自我发现', text: cs.discovery, dot: 'var(--cinnabar)', pulse: true },
    { label: '调整动作', text: cs.adjustment, dot: 'var(--gold)' },
    { label: '后续结果', text: cs.outcome, dot: 'var(--ink)' },
  ];

  // 反复说明：本专题排在该里程碑之后的下一个关联里程碑
  const idx = topic.milestoneIds.indexOf(cs.milestoneId);
  const nextId = idx >= 0 ? topic.milestoneIds[idx + 1] : undefined;
  const nextM = nextId ? getMilestone(nextId) : undefined;

  const excerpts = (milestone?.excerpts ?? []).slice(0, 2);
  const chapterNum = (cid: string) => {
    const n = parseInt(cid.replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? `第${n}章` : cid;
  };

  return (
    <article ref={ref} className="mb-12 last:mb-0">
      {/* 链头：里程碑 chip + 案例概括 */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link
          to={milestone ? `/milestones/${milestone.slug}` : '/map'}
          className="inline-flex items-center gap-1.5 rounded-tag border border-line-strong px-2 py-1 font-sans text-[12.5px] font-medium tracking-[0.04em] text-ink-2 transition-colors duration-200 hover:border-cinnabar hover:text-cinnabar"
          aria-label={`查看里程碑 ${cs.milestoneId} ${milestone?.title ?? ''} 详情`}
        >
          <span aria-hidden className="inline-block size-1.5 rounded-full bg-cinnabar" />
          {cs.milestoneId} · {cs.stage}
        </Link>
        {milestone && (
          <span className="font-sans text-[12.5px] text-ink-3">{milestone.title}</span>
        )}
      </div>
      <p className="mb-6 text-[15px] leading-[1.85] text-ink-2">{cs.caseSummary}</p>

      {/* 五步纵向时间线 */}
      <div className="relative pl-7">
        {/* 竖线描绘 600ms */}
        <motion.span
          aria-hidden
          className="absolute bottom-2 left-[5px] top-1 w-0.5 bg-line-strong"
          style={{ transformOrigin: 'top' }}
          initial={false}
          animate={show ? { scaleY: 1 } : { scaleY: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        />
        <ol className="space-y-6">
          {steps.map((s, i) => (
            <motion.li
              key={s.label}
              className="relative"
              initial={false}
              animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: 0.35 + i * 0.15, ease: EASE }}
            >
              {/* 节点圆点（朱砂节点单次脉冲） */}
              <motion.span
                aria-hidden
                className="absolute -left-7 top-[7px] size-2.5 rounded-full"
                style={{ background: s.dot }}
                initial={false}
                animate={
                  s.pulse && show && !reduced ? { scale: [1, 1.6, 1] } : { scale: 1 }
                }
                transition={
                  s.pulse
                    ? { duration: 0.6, delay: 0.35 + i * 0.15 + 0.25, times: [0, 0.5, 1] }
                    : { duration: 0.2 }
                }
              />
              <h4
                className="mb-1 font-sans text-[12.5px] font-medium tracking-[0.06em]"
                style={{ color: s.dot }}
              >
                {s.label}
              </h4>
              <p className="text-[15px] leading-[1.85] text-ink">{s.text}</p>
              {s.label === '后续结果' && milestone && milestone.costs.length > 0 && (
                <p className="mt-1.5 leading-[1.7] text-teal" style={{ fontSize: 13 }}>
                  代价：{milestone.costs[0]}
                </p>
              )}
            </motion.li>
          ))}
        </ol>

        {/* 链内原书摘录（1–2 个，带章节与 PDF 页码） */}
        {excerpts.length > 0 && (
          <div className="mt-6 space-y-4">
            {excerpts.map((ex) => (
              <ContentTag
                key={ex.text}
                layer="excerpt"
                source={`${chapterNum(ex.chapterId)} · PDF p.${ex.pdfPage}`}
              >
                「{ex.text}」
              </ContentTag>
            ))}
          </div>
        )}

        {/* 反复说明（强制）：灰青左边线 */}
        {milestone && milestone.recurrences.length > 0 && (
          <p className="mt-6 border-l-[3px] border-teal pl-4 leading-[1.8] text-teal" style={{ fontSize: 13 }}>
            反复说明：这个问题此后还出现过——{milestone.recurrences[0]}
            {nextM && (
              <>
                （见{' '}
                <Link
                  to={`/milestones/${nextM.slug}`}
                  className="link-grow text-teal underline-offset-2"
                >
                  {nextM.id} {nextM.title}
                </Link>
                ）
              </>
            )}
          </p>
        )}
      </div>
    </article>
  );
}
