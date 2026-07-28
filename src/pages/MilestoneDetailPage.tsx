/**
 * 里程碑详情 `/milestones/:slug` — 14 段统一模板（milestone-detail.md）
 * 页头（编号+四字标题+时期+一句话变化+四组关键词+地形切片，M06 朱砂中轴装饰）
 * → §1 外部处境 … §14 我们怎样读这一段 → 标记已读 → 上一个/下一个导航。
 * 数据全部来自 @/data；阅读进度条由 Navbar 挂载，本页负责文末「标记已读」。
 */
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { motion } from 'framer-motion';
import { AArrowDown, AArrowUp, ChevronRight } from 'lucide-react';
import { chaptersOfMilestone, getMilestone, getTopic, milestones } from '@/data';
import ContentTag from '@/components/ContentTag';
import BeforeAfter from '@/components/BeforeAfter';
import FavoriteButton from '@/components/FavoriteButton';
import MarkReadButton from '@/components/ReadingProgress';
import SealMark from '@/components/SealMark';
import KeywordGroups from '@/components/content/KeywordGroups';
import TerrainSlice from '@/components/content/TerrainSlice';
import SituationIcon from '@/components/content/SituationIcon';
import SectionBlock from '@/components/content/SectionBlock';
import MiniTimeline from '@/components/content/MiniTimeline';
import BeforeAfterMini from '@/components/content/BeforeAfterMini';
import TopicLinkCard from '@/components/content/TopicLinkCard';
import MilestonePager from '@/components/content/MilestonePager';
import StickyToc from '@/components/content/StickyToc';
import type { TocItem } from '@/components/content/StickyToc';
import {
  buildBeforeAfterRows,
  excerptSource,
  moodOf,
  pickExcerpt,
} from '@/components/content/milestone-utils';
import { cn } from '@/lib/utils';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

const TOC: TocItem[] = [
  { id: 'sec-situation', label: '外部处境' },
  { id: 'sec-mindset', label: '当时心态' },
  { id: 'sec-former', label: '原来的自己' },
  { id: 'sec-trigger', label: '触发事件' },
  { id: 'sec-discovery', label: '自我发现' },
  { id: 'sec-demands', label: '新要求' },
  { id: 'sec-change', label: '做法改变' },
  { id: 'sec-outcome', label: '结果' },
  { id: 'sec-cost', label: '代价' },
  { id: 'sec-recurrence', label: '旧问题反复' },
  { id: 'sec-topics', label: '关联专题' },
  { id: 'sec-chapters', label: '章节与出处' },
  { id: 'sec-excerpt', label: '原书一段' },
  { id: 'sec-editorial', label: '我们怎样读这一段' },
];

/** 字号切换三档（作用于阅读区整体缩放） */
const FONT_SCALES = [0.94, 1, 1.1];

export default function MilestoneDetailPage() {
  const { slug } = useParams();
  const milestone = getMilestone(slug ?? '');
  const [scaleIdx, setScaleIdx] = useState(1);

  const derived = useMemo(() => {
    if (!milestone) return null;
    const idx = milestones.findIndex((m) => m.id === milestone.id);
    return {
      chapters: chaptersOfMilestone(milestone.id),
      topics: milestone.topicIds
        .map((tid) => getTopic(tid))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
      rows: buildBeforeAfterRows(milestone),
      mindsetExcerpt: pickExcerpt(milestone, 1),
      discoveryExcerpt: pickExcerpt(milestone, 2),
      headExcerpt: pickExcerpt(milestone, 0),
      next: idx >= 0 && idx < milestones.length - 1 ? milestones[idx + 1] : null,
    };
  }, [milestone]);

  if (!milestone || !derived) {
    return (
      <div className="mx-auto flex w-full max-w-reading flex-col items-start gap-4 px-4 py-24 md:px-8">
        <h1 className="font-serif text-[30px] font-bold leading-[1.35] text-ink md:text-[40px]">
          没有找到这个里程碑
        </h1>
        <p className="text-[17px] leading-[1.85] text-ink-2">
          这个地址对应的里程碑不存在，可能链接已经过期。
        </p>
        <Link to="/map" className="link-grow mt-2 font-sans text-[14px] text-cinnabar">
          回到人生地图 →
        </Link>
      </div>
    );
  }

  const m = milestone;
  const isM06 = m.id === 'M06';
  const mood = moodOf(m.id);
  const volume = derived.chapters[0]?.volume;
  const discoverySentence = m.discoveries[0];
  const restDiscoveries = m.discoveries.slice(1);

  return (
    <div className="mx-auto w-full max-w-page px-4 pb-24 md:px-8">
      {/* ---------------- 页头区 ---------------- */}
      <header className="pt-10 md:pt-14">
        {/* 面包屑：人生地图 / 卷名 / 本里程碑 */}
        <nav aria-label="面包屑" className="mb-6 flex flex-wrap items-center gap-1.5 font-sans text-[13px] text-ink-3">
          <Link to="/map" className="link-grow hover:text-ink">
            人生地图
          </Link>
          <ChevronRight size={13} strokeWidth={1.5} aria-hidden />
          {volume && (
            <>
              <Link to="/chapters" className="link-grow hover:text-ink">
                {volume}
              </Link>
              <ChevronRight size={13} strokeWidth={1.5} aria-hidden />
            </>
          )}
          <span aria-current="page" className="text-ink-2">
            {m.id} {m.title}
          </span>
        </nav>

        {/* M06 专属：中轴标记 + 朱砂小旗标 */}
        {isM06 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="mb-6 flex items-center gap-4"
          >
            <img src={`${import.meta.env.BASE_URL}axis-mark.svg`} alt="" aria-hidden className="h-20 w-auto md:h-28" />
            <div className="flex items-center gap-3">
              <SealMark size={40} />
              <span className="inline-flex items-center rounded-seal bg-cinnabar px-2.5 py-1 font-sans text-[12.5px] font-medium tracking-[0.08em] text-paper">
                中轴转折
              </span>
            </div>
          </motion.div>
        )}

        {/* 大编号 + 标题 + 白话副题 */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <motion.span
            aria-hidden
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.25 }}
            className={cn(
              'tnum font-serif text-[56px] font-bold leading-none md:text-[72px]',
              isM06 ? 'text-cinnabar' : 'text-gold-deep',
            )}
          >
            {m.id}
          </motion.span>
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: EASE }}
              className="font-serif text-[30px] font-bold leading-[1.35] tracking-[0.02em] text-ink md:text-[40px] md:leading-[1.3]"
            >
              {m.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.16, ease: EASE }}
              className="mt-2 max-w-[34ch] text-[16px] leading-[1.85] text-ink-2 md:text-[17px]"
            >
              {m.summary}
            </motion.p>
          </div>
        </div>

        {/* 元信息行：时期 · 所属卷 · 关键事件 chips · 收藏 · 字号切换 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.24 }}
          className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-y border-line py-3.5"
        >
          <span className="text-[13.5px] leading-[1.7] text-ink-2">{m.period}</span>
          {volume && (
            <span className="font-sans text-[12.5px] tracking-[0.04em] text-ink-3">{volume}</span>
          )}
          <span className="flex flex-wrap gap-1.5">
            {m.situationKeywords.slice(0, 3).map((kw) => (
              <span
                key={kw}
                className="rounded-tag bg-paper-3 px-2 py-0.5 font-sans text-[12px] tracking-[0.04em] text-ink-2"
              >
                {kw}
              </span>
            ))}
          </span>
          <span className="ml-auto flex items-center gap-1">
            <FavoriteButton id={m.id} />
            <span className="mx-1 h-4 w-px bg-line" aria-hidden />
            <span className="flex items-center" role="group" aria-label="字号切换">
              <button
                type="button"
                aria-label="减小字号"
                disabled={scaleIdx === 0}
                onClick={() => setScaleIdx((i) => Math.max(0, i - 1))}
                className="inline-flex size-8 items-center justify-center rounded-tag text-ink-3 transition-colors duration-200 hover:text-ink disabled:opacity-40"
              >
                <AArrowDown size={16} strokeWidth={1.5} aria-hidden />
              </button>
              <button
                type="button"
                aria-label="增大字号"
                disabled={scaleIdx === FONT_SCALES.length - 1}
                onClick={() => setScaleIdx((i) => Math.min(FONT_SCALES.length - 1, i + 1))}
                className="inline-flex size-8 items-center justify-center rounded-tag text-ink-3 transition-colors duration-200 hover:text-ink disabled:opacity-40"
              >
                <AArrowUp size={16} strokeWidth={1.5} aria-hidden />
              </button>
            </span>
          </span>
        </motion.div>

        {/* 四组关键词 chips */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: EASE }}
          className="mt-6"
        >
          <KeywordGroups milestone={m} />
        </motion.div>

        {/* 页头底图：地形切片 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.36 }}
          className="mt-8"
        >
          <TerrainSlice milestone={m} />
        </motion.div>
      </header>

      {/* ---------------- 正文：720px 阅读栏 + 右栏 sticky 目录 ---------------- */}
      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,720px)_200px] lg:justify-between">
        <article
          className="min-w-0 space-y-16"
          style={{ zoom: FONT_SCALES[scaleIdx] }}
        >
          {/* §1 外部处境 */}
          <SectionBlock id="sec-situation" title="外部处境">
            <div className="flex items-start gap-4">
              <SituationIcon mood={mood} />
              <ContentTag layer="fact" className="flex-1">
                <p>{m.externalSituation}</p>
              </ContentTag>
            </div>
          </SectionBlock>

          {/* §2 当时心态 */}
          <SectionBlock id="sec-mindset" title="当时心态">
            <div className="space-y-5">
              <ContentTag layer="interpretation">
                <p>{m.mindset}</p>
              </ContentTag>
              {derived.mindsetExcerpt && (
                <ContentTag layer="excerpt" source={excerptSource(derived.mindsetExcerpt)}>
                  <p>「{derived.mindsetExcerpt.text}」</p>
                </ContentTag>
              )}
              <div className="flex flex-wrap gap-1.5">
                {m.mindsetKeywords.slice(0, 3).map((kw) => (
                  <span
                    key={kw}
                    className="rounded-tag border border-line-strong px-2.5 py-1 font-sans text-[12.5px] tracking-[0.04em] text-ink-2"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </SectionBlock>

          {/* §3 原来的自己 */}
          <SectionBlock id="sec-former" title="原来的自己">
            <ContentTag layer="interpretation">
              <p>{m.formerSelf}</p>
            </ContentTag>
          </SectionBlock>

          {/* §4 触发事件 */}
          <SectionBlock id="sec-trigger" title="触发事件">
            <MiniTimeline />
            <ContentTag layer="fact">
              <ul className="space-y-3">
                {m.triggerEvents.map((ev) => (
                  <li key={ev.slice(0, 12)} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-[11px] inline-block size-1.5 shrink-0 bg-cinnabar" />
                    <span>{ev}</span>
                  </li>
                ))}
              </ul>
            </ContentTag>
          </SectionBlock>

          {/* §5 自我发现（情绪核心段） */}
          <SectionBlock id="sec-discovery" title="自我发现">
            {discoverySentence && (
              <div className="relative mb-6 pl-5">
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-[3px] origin-top bg-cinnabar"
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, margin: '-15% 0px' }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-15% 0px' }}
                  transition={{ duration: 0.48, delay: 0.15, ease: EASE }}
                  className={cn(
                    'font-serif font-semibold leading-[1.7] text-cinnabar',
                    isM06 ? 'text-[19px] md:text-[21px]' : 'text-[17px] md:text-[19px]',
                  )}
                >
                  {discoverySentence}
                </motion.p>
              </div>
            )}
            <div className="space-y-5">
              {restDiscoveries.length > 0 && (
                <ContentTag layer="interpretation">
                  <div className="space-y-3">
                    {restDiscoveries.map((d) => (
                      <p key={d.slice(0, 12)}>{d}</p>
                    ))}
                  </div>
                </ContentTag>
              )}
              {derived.discoveryExcerpt && (
                <ContentTag layer="excerpt" source={excerptSource(derived.discoveryExcerpt)}>
                  <p>「{derived.discoveryExcerpt.text}」</p>
                </ContentTag>
              )}
            </div>
          </SectionBlock>

          {/* §6 新要求 */}
          <SectionBlock id="sec-demands" title="新要求">
            <ContentTag layer="interpretation">
              <ul className="space-y-3">
                {m.newDemands.map((d) => (
                  <li key={d.slice(0, 12)} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-[10px] inline-block size-1.5 shrink-0 bg-cinnabar" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </ContentTag>
          </SectionBlock>

          {/* §7 做法改变 — BeforeAfter 对照大版（核心） */}
          <SectionBlock id="sec-change" title="做法改变">
            <BeforeAfter rows={derived.rows} />
          </SectionBlock>

          {/* §8 结果 */}
          <SectionBlock id="sec-outcome" title="结果">
            <ContentTag layer="fact">
              <div className="space-y-3">
                {m.outcomes.map((o, i) => (
                  <p key={o.slice(0, 12)}>
                    <span className="mr-2 font-sans text-[12px] tracking-[0.06em] text-ink-3">
                      {i === 0 ? '短期' : i === m.outcomes.length - 1 ? '长期' : '随后'}
                    </span>
                    {o}
                  </p>
                ))}
              </div>
            </ContentTag>
          </SectionBlock>

          {/* §9 代价 */}
          <SectionBlock id="sec-cost" title="代价">
            <ContentTag layer="interpretation">
              <ul className="space-y-3">
                {m.costs.map((c) => (
                  <li key={c.slice(0, 12)} className="flex items-start gap-2.5">
                    <span aria-hidden className="mt-[10px] inline-block size-1.5 shrink-0 bg-teal" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </ContentTag>
            <p className="mt-4 font-sans text-[13px] tracking-[0.04em] text-teal">
              成长不是没有成本的。
            </p>
          </SectionBlock>

          {/* §10 旧问题反复 */}
          <SectionBlock id="sec-recurrence" title="旧问题反复">
            <ContentTag layer="interpretation">
              <BeforeAfterMini
                thought={m.outcomes[0] ?? ''}
                relapse={m.recurrences.join('。')}
              />
              {derived.next && (
                <p className="mt-4">
                  <Link
                    to={`/milestones/${derived.next.slug}`}
                    className="inline-flex items-center gap-1 rounded-tag border border-line-strong px-2.5 py-1 font-sans text-[12.5px] tracking-[0.04em] text-ink-2 transition-colors duration-200 hover:border-cinnabar hover:text-cinnabar"
                  >
                    这一阶段的问题在后来仍会回来 → {derived.next.id} {derived.next.title}
                  </Link>
                </p>
              )}
            </ContentTag>
          </SectionBlock>

          {/* §11 关联专题 */}
          <SectionBlock id="sec-topics" title="关联专题">
            <div className="grid gap-4 sm:grid-cols-2">
              {derived.topics.map((t) => (
                <TopicLinkCard key={t.id} topic={t} />
              ))}
            </div>
          </SectionBlock>

          {/* §12 章节与出处 */}
          <SectionBlock id="sec-chapters" title="章节与出处">
            <div className="overflow-x-auto rounded-card border border-line">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-line bg-paper-2 font-sans text-[12.5px] tracking-[0.06em] text-ink-3">
                    <th scope="col" className="px-4 py-2.5 font-medium">章节</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">章节名</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">PDF 页码</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">所属卷</th>
                  </tr>
                </thead>
                <tbody>
                  {derived.chapters.map((c, i) => (
                    <tr
                      key={c.id}
                      className={cn(
                        'border-b border-line text-[14px] leading-[1.7] text-ink-2',
                        i % 2 === 1 && 'bg-paper-3/40',
                      )}
                    >
                      <td className="tnum px-4 py-2.5 font-sans text-[13px] text-gold-deep">
                        第{c.order}章
                      </td>
                      <td className="px-4 py-2.5 text-ink">{c.title}</td>
                      <td className="tnum px-4 py-2.5 font-sans text-[13px]">
                        p.{c.pdfPageStart}–{c.pdfPageEnd}
                      </td>
                      <td className="px-4 py-2.5 font-sans text-[13px] text-ink-3">{c.volume}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {derived.chapters[0] && (
              <p className="mt-4">
                <Link
                  to={`/chapters#ch-${derived.chapters[0].order}`}
                  className="link-grow font-sans text-[14px] text-cinnabar"
                >
                  去章节导读看本章 →
                </Link>
              </p>
            )}
          </SectionBlock>

          {/* §13 原书一段 */}
          {derived.headExcerpt && (
            <SectionBlock id="sec-excerpt" title="原书一段">
              <figure>
                <img src={`${import.meta.env.BASE_URL}ink-wash-line.svg`} alt="" aria-hidden className="mb-6 h-3 w-full opacity-70" loading="lazy" />
                <blockquote className="px-6">
                  <p className="font-serif text-[19px] leading-[2] text-ink">
                    「{derived.headExcerpt.text}」
                  </p>
                </blockquote>
                <figcaption className="mt-4 px-6 text-right font-sans text-[12.5px] tracking-[0.04em] text-ink-3">
                  {excerptSource(derived.headExcerpt)}
                </figcaption>
                <img src={`${import.meta.env.BASE_URL}ink-wash-line.svg`} alt="" aria-hidden className="mt-6 h-3 w-full opacity-70" loading="lazy" />
              </figure>
            </SectionBlock>
          )}

          {/* §14 我们怎样读这一段 */}
          <SectionBlock id="sec-editorial" title="我们怎样读这一段">
            <div className="space-y-5">
              <ContentTag layer="interpretation">
                <p>{m.editorialNote}</p>
              </ContentTag>
              <ContentTag layer="reflection">
                <p>
                  如果把「{m.title}」放进你眼下的生活：你正卡在这一段的哪一环——是没看清处境，
                  还是看清了之后，迟迟不肯付出改变的代价？
                </p>
              </ContentTag>
            </div>
          </SectionBlock>

          {/* 标记已读 */}
          <div className="flex items-center justify-between border-t border-line pt-8">
            <MarkReadButton contentId={m.id} />
            <FavoriteButton id={m.id} size={20} />
          </div>

          {/* 页尾导航 */}
          <MilestonePager current={m} />
        </article>

        {/* 右栏 sticky 目录（仅桌面） */}
        <aside className="hidden lg:block">
          <StickyToc items={TOC} />
        </aside>
      </div>
    </div>
  );
}
