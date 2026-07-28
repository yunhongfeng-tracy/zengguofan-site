/**
 * 专题详情 `/topics/:slug`（topic-detail.md）
 * 页头（面包屑/分类+编号/问句 H1/引子/元信息+字号切换）→ 迷你地形图联动条
 * → 正文七节（问题描述/常见误区/案例链/适用边界/实践建议/延伸思考/来源）
 * 右栏 sticky 目录（scrollspy）→ 页尾关联区（关联里程碑 + 相关专题）→ 上/下一专题导航。
 * 内容分层纪律：摘录=原书摘录(章节+PDF页码) / 误区=事实概括 / 边界=编辑解读 /
 * 建议=实践建议(可勾选) / editorialNote=延伸思考(问句结尾)。
 */
import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { Link, useParams } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getTopic, milestonesOfTopic, relatedTopics, topics } from '@/data';
import type { Topic, TopicCategory } from '@/data/types';
import ContentTag from '@/components/ContentTag';
import EmptyState from '@/components/EmptyState';
import FavoriteButton from '@/components/FavoriteButton';
import MiniTerrain from '@/components/topics/MiniTerrain';
import CaseChain from '@/components/topics/CaseChain';
import TopicToc, { TopicTocBar } from '@/components/topics/TopicToc';
import TopicRowCard from '@/components/topics/TopicRowCard';
import FontSizeControl, { useTopicFontSize } from '@/components/topics/FontSizeControl';
import { CATEGORY_DOT } from '@/lib/category';
import { cn } from '@/lib/utils';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];
const CN_NUM = ['一', '二', '三', '四', '五', '六'];

const CAT_TO_SLUG: Record<TopicCategory, string> = {
  自我与成长: 'self',
  关系与处事: 'relations',
  权力与声誉: 'power',
  局限与安放: 'limits',
};

function SectionH2({ id, children }: { id: string; children: string }) {
  return (
    <h2
      id={id}
      className="mb-6 scroll-mt-28 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
    >
      {children}
    </h2>
  );
}

export default function TopicDetailPage() {
  const { slug } = useParams();
  const topic = getTopic(slug ?? '');
  const [fs, setFs] = useTopicFontSize();

  const readingMinutes = useMemo(() => {
    if (!topic) return 0;
    const chars = [
      topic.question,
      ...topic.symptoms,
      ...topic.commonMistakes,
      ...topic.caseStudies.flatMap((c) => [
        c.caseSummary, c.initialApproach, c.failureFeedback, c.discovery, c.adjustment, c.outcome,
      ]),
      ...topic.limitations,
      ...topic.actions,
      topic.editorialNote,
    ].join('').length;
    return Math.max(4, Math.round(chars / 400));
  }, [topic]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-reading px-4 py-24">
        <EmptyState message="没有找到这个专题，它可能已经被移走了。" resetLabel="返回课题列表" onReset={undefined} />
        <div className="-mt-8 text-center">
          <Link to="/topics" className="link-grow font-sans text-[14px] text-cinnabar">
            返回课题列表
          </Link>
        </div>
      </div>
    );
  }

  const linked = milestonesOfTopic(topic.id);
  const related = relatedTopics(topic.id);
  const idx = topics.findIndex((t) => t.id === topic.id);
  const prev = idx > 0 ? topics[idx - 1] : null;
  const next = idx < topics.length - 1 ? topics[idx + 1] : null;

  const headerStagger = (i: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.38, delay: i * 0.09, ease: EASE },
  });

  return (
    <article
      className="mx-auto w-full max-w-page px-4 pb-24 pt-12 md:px-8 md:pt-16"
      style={{ '--topic-fs': `${fs}px` } as CSSProperties}
    >
      {/* 1. 页头 */}
      <motion.nav
        aria-label="面包屑"
        {...headerStagger(0)}
        className="mb-6 flex items-center gap-2 font-sans text-[13px] text-ink-3"
      >
        <Link to="/topics" className="link-grow hover:text-ink-2">课题</Link>
        <span aria-hidden>/</span>
        <Link to={`/topics?cat=${CAT_TO_SLUG[topic.category]}`} className="link-grow hover:text-ink-2">
          {topic.category}
        </Link>
        <span aria-hidden>/</span>
        <span className="text-ink-2">{topic.id}</span>
      </motion.nav>

      <motion.div {...headerStagger(1)} className="mb-4 flex items-center gap-2 font-sans text-[12.5px] tracking-[0.06em]">
        <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: CATEGORY_DOT[topic.category] }} />
        <span className="text-ink-2">{topic.category}</span>
        <span className="text-ink-3">{topic.id}</span>
      </motion.div>

      <motion.h1
        {...headerStagger(2)}
        className="mb-5 max-w-reading font-serif text-[30px] font-bold leading-[1.35] tracking-[0.02em] text-ink md:text-[40px] md:leading-[1.3]"
      >
        {topic.title}？
      </motion.h1>

      <motion.p {...headerStagger(3)} className="mb-6 max-w-reading text-[17px] leading-[1.85] text-ink-2">
        {topic.question}
      </motion.p>

      <motion.div
        {...headerStagger(4)}
        className="mb-10 flex flex-wrap items-center gap-x-5 gap-y-3 font-sans text-[13px] text-ink-3"
      >
        <span className="tnum">预计阅读 {readingMinutes} 分钟</span>
        <span className="inline-flex items-center gap-1 text-ink-2">
          <FavoriteButton id={topic.id} />
          收藏
        </span>
        <FontSizeControl value={fs} onChange={setFs} />
      </motion.div>

      {/* 2. 关联里程碑迷你地形图（双向联动） */}
      <motion.section
        aria-label="关联里程碑"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="mb-14 max-w-[880px]"
      >
        <MiniTerrain linkedIds={topic.milestoneIds} />
      </motion.section>

      {/* 移动端目录横条 */}
      <div className="max-w-reading">
        <TopicTocBar />
      </div>

      {/* 3. 正文 + 右栏目录 */}
      <div className="flex gap-12">
        <div className="min-w-0 max-w-reading flex-1 [&_p]:text-[length:var(--topic-fs)] [&_section>div]:text-[length:var(--topic-fs)]">
          {/* §1 问题描述 */}
          <section aria-labelledby="problem" className="mb-16">
            <SectionH2 id="problem">这个问题是什么</SectionH2>
            <p className="mb-5 leading-[1.85] text-ink">
              它很少以「人生大问题」的样子出现，更多时候是一些具体的小状态。如果下面这些你并不陌生，这个问题就已经是你的了：
            </p>
            <ul className="space-y-3">
              {topic.symptoms.map((s) => (
                <li key={s} className="flex gap-3 leading-[1.85] text-ink-2">
                  <span aria-hidden className="mt-[0.85em] size-1.5 shrink-0 rounded-full bg-ink-3" />
                  <span className="text-[length:var(--topic-fs)]">{s}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* §2 常见误区 */}
          <section aria-labelledby="mistakes" className="mb-16">
            <SectionH2 id="mistakes">我们通常怎样误解它</SectionH2>
            <div className="space-y-6">
              {topic.commonMistakes.map((m, i) => (
                <div key={m}>
                  <h3 className="mb-2 font-sans text-[12.5px] font-medium tracking-[0.08em] text-ink-3">
                    误区{CN_NUM[i] ?? i + 1}
                  </h3>
                  <ContentTag layer="fact">{m}</ContentTag>
                  <p className="mt-2 leading-[1.8] text-ink-2">
                    曾国藩也这样以为过——下面的案例链里，有他为此付出的代价。
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* §3 案例链 */}
          <section aria-labelledby="case-chain" className="mb-16">
            <SectionH2 id="case-chain">他怎样走过这个问题</SectionH2>
            {topic.caseStudies.map((cs) => (
              <CaseChain key={cs.milestoneId} topic={topic} caseStudy={cs} />
            ))}
          </section>

          {/* §4 适用边界 */}
          <section aria-labelledby="limits" className="mb-16">
            <SectionH2 id="limits">他的做法什么时候不适用</SectionH2>
            <p className="mb-5 leading-[1.85] text-ink-2">
              曾国藩的办法在他的处境里有效，但处境不能照搬。以下边界请先看完，再决定要不要学：
            </p>
            <div className="space-y-5">
              {topic.limitations.map((l) => (
                <ContentTag key={l} layer="interpretation">{l}</ContentTag>
              ))}
            </div>
          </section>

          {/* §5 实践建议 */}
          <section aria-labelledby="actions" className="mb-16">
            <SectionH2 id="actions">如果你正面对这个问题</SectionH2>
            <div className="space-y-5">
              {topic.actions.map((a, i) => (
                <ContentTag key={a} layer="action" actionId={`${topic.id}-a${i + 1}`}>
                  {a}
                </ContentTag>
              ))}
            </div>
            <p className="mt-5 border-l-[3px] border-teal pl-4 leading-[1.8] text-teal" style={{ fontSize: 13 }}>
              反向提醒：如果做不到，不必自责——他自己也反复过。
            </p>
          </section>

          {/* §6 延伸思考 */}
          <section aria-labelledby="reflection" className="mb-16">
            <SectionH2 id="reflection">留给你</SectionH2>
            <div className="space-y-5">
              <ContentTag layer="reflection">{topic.editorialNote}</ContentTag>
              <ContentTag layer="reflection">
                读到这里，回到开头的问题——「{topic.title}？」你现在的答案，和点开这一页时有不同吗？
              </ContentTag>
            </div>
            <div aria-hidden className="h-12" />
          </section>

          {/* §7 来源 */}
          <section aria-labelledby="sources" className="mb-4">
            <SectionH2 id="sources">来源</SectionH2>
            <div className="overflow-x-auto rounded-card border border-line">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="font-sans text-[12.5px] tracking-[0.06em] text-ink-3">
                    <th scope="col" className="px-4 py-3 font-medium">章节</th>
                    <th scope="col" className="px-4 py-3 font-medium">章节名</th>
                    <th scope="col" className="px-4 py-3 font-medium">原书页码</th>
                    <th scope="col" className="px-4 py-3 font-medium">内容层使用情况</th>
                  </tr>
                </thead>
                <tbody className="font-sans text-[13px] text-ink-2">
                  {topic.sources.map((s, i) => (
                    <tr key={s.chapterId} className={i % 2 === 1 ? 'bg-paper-3/50' : undefined}>
                      <td className="border-t border-line px-4 py-3 tnum">{s.chapterId}</td>
                      <td className="border-t border-line px-4 py-3">{s.chapterTitle}</td>
                      <td className="border-t border-line px-4 py-3 tnum">
                        PDF p.{s.pdfPageStart}–{s.pdfPageEnd}
                      </td>
                      <td className="border-t border-line px-4 py-3 leading-[1.7]">{s.note ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 font-sans leading-[1.7] text-ink-3" style={{ fontSize: 13 }}>
              本页为学习性解读，引用均已标注；阅读原文请购买正版原书。
            </p>
          </section>
        </div>

        {/* 右栏目录（桌面 sticky） */}
        <TopicToc topic={topic} />
      </div>

      {/* 5. 页尾关联区 */}
      <motion.section
        aria-label="关联内容"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.4, ease: EASE }}
        className="mt-8 grid gap-12 border-t border-line pt-14 lg:grid-cols-2"
      >
        {/* 左：关联里程碑 */}
        <div>
          <h2 className="mb-5 font-serif text-[21px] font-semibold text-ink">关联里程碑</h2>
          <ul className="space-y-4">
            {linked.map((m) => (
              <li key={m.id}>
                <Link
                  to={`/milestones/${m.slug}`}
                  className="group block rounded-card bg-paper-2 p-5 shadow-lift transition-[box-shadow] duration-200 hover:shadow-lift-hover"
                >
                  <div className="mb-1.5 flex items-baseline gap-2">
                    <span className="font-sans text-[12.5px] tracking-[0.06em] text-ink-3 tnum">{m.id}</span>
                    <h3 className="font-serif text-[17px] font-semibold text-ink transition-colors duration-200 group-hover:text-cinnabar">
                      {m.title}
                    </h3>
                  </div>
                  <p className="mb-1.5 leading-[1.7] text-ink-2" style={{ fontSize: 14 }}>{m.summary}</p>
                  <p className="mb-3 leading-[1.7] text-ink-3" style={{ fontSize: 13 }}>
                    从「{m.mindsetKeywords[0]}」到「{m.adjustmentKeywords[0]}」
                  </p>
                  <span className="link-grow inline-flex items-center gap-1 font-sans text-cinnabar" style={{ fontSize: 13 }}>
                    进入
                    <ArrowRight size={13} strokeWidth={1.5} aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 右：相关专题 */}
        <div>
          <h2 className="mb-5 font-serif text-[21px] font-semibold text-ink">相关专题</h2>
          <ul className="space-y-4">
            {related.map((t) => (
              <li key={t.id}>
                <TopicRowCard topic={t} />
              </li>
            ))}
          </ul>
        </div>
      </motion.section>

      {/* 6. 底部导航：上一 / 下一专题 */}
      <nav aria-label="专题导航" className="mt-16 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-stretch sm:justify-between">
        {prev ? (
          <TopicNavLink topic={prev} dir="prev" />
        ) : (
          <Link to="/topics" className="link-grow inline-flex items-center gap-2 font-sans text-[14px] text-ink-2 hover:text-cinnabar">
            <ArrowLeft size={15} strokeWidth={1.5} aria-hidden />
            回到课题列表
          </Link>
        )}
        {next ? (
          <TopicNavLink topic={next} dir="next" />
        ) : (
          <Link to="/topics" className="link-grow inline-flex items-center gap-2 self-end font-sans text-[14px] text-ink-2 hover:text-cinnabar">
            回到课题列表
            <ArrowRight size={15} strokeWidth={1.5} aria-hidden />
          </Link>
        )}
      </nav>
    </article>
  );
}

function TopicNavLink({ topic, dir }: { topic: Topic; dir: 'prev' | 'next' }) {
  const isPrev = dir === 'prev';
  return (
    <Link
      to={`/topics/${topic.slug}`}
      className={`group max-w-[320px] ${isPrev ? '' : 'self-end text-right sm:ml-auto'}`}
    >
      <span className={cn('mb-1 flex items-center gap-1.5 font-sans text-[12.5px] text-ink-3', !isPrev && 'justify-end')}>
        {isPrev && <ArrowLeft size={13} strokeWidth={1.5} aria-hidden />}
        {isPrev ? '上一专题' : '下一专题'} {topic.id}
        {!isPrev && <ArrowRight size={13} strokeWidth={1.5} aria-hidden />}
      </span>
      <span className="font-serif text-[15px] font-semibold leading-[1.6] text-ink transition-colors duration-200 group-hover:text-cinnabar">
        {topic.title}
      </span>
    </Link>
  );
}
