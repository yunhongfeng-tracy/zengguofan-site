/**
 * 首页 `/` — 双入口叙事首页（design/home.md）
 * S1 首屏 Hero → S2 课题入口 → S3 地形图预览(GSAP 组件) → S4 大悔大悟(GSAP 组件)
 * → S5 五个重点里程碑 → S6 推荐路径 → S7 阅读方法 → S8 来源与边界。
 * 本文件只使用 framer-motion；GSAP 隔离在 components/home/MapPreviewSection 与 AxisSection。
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowRight, Search, Route, Split, PenLine } from 'lucide-react';
import { topics, FOCUS_MILESTONE_IDS, TOPIC_CATEGORIES, BOOK_INFO, getMilestone, getTopic } from '@/data';
import type { TopicCategory } from '@/data/types';
import SealMark from '@/components/SealMark';
import FilterChip from '@/components/FilterChip';
import TerrainCurve from '@/components/home/TerrainCurve';
import MapPreviewSection from '@/components/home/MapPreviewSection';
import AxisSection from '@/components/home/AxisSection';
import { CATEGORY_DOT } from '@/lib/category';
import { cn } from '@/lib/utils';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

/* ---------------- S1 首屏 Hero ---------------- */

function Hero() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const displaySegments = ['你现在', '正在解决', '什么人生问题？'];

  return (
    <section className="relative flex min-h-[calc(100dvh-64px)] items-center overflow-hidden">
      {/* 移动端：地形图缩为背景装饰 */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 opacity-[0.14] lg:hidden">
        <TerrainCurve variant="mini" />
      </div>

      <div className="mx-auto grid w-full max-w-page grid-cols-1 items-center gap-12 px-4 py-16 md:px-8 lg:grid-cols-[7fr_5fr]">
        {/* 左栏 */}
        <div className="max-w-[560px]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="mb-6 flex items-center gap-2.5 font-sans text-[13px] tracking-[0.08em] text-ink-2"
          >
            <SealMark size={24} />
            曾国藩读书录
          </motion.div>

          <h1 className="mb-6 font-serif text-[34px] font-bold leading-[1.3] tracking-[0.02em] text-ink md:text-[56px] md:leading-[1.25]">
            {displaySegments.map((seg, i) => (
              <motion.span
                key={seg}
                className="inline-block"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 + i * 0.12, ease: EASE }}
              >
                {seg}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.2 + 0.36, ease: EASE }}
            className="mb-8 text-[17px] leading-[1.85] text-ink-2"
          >
            1858 年，47 岁的曾国藩在谷底重新认识自己。这个网站把他的一生当作一份长期的自我调整样本——有反复，有代价，也有局限。
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 + 0.36, ease: EASE }}
            className="flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => scrollTo('s2')}
              className="inline-flex h-12 items-center gap-2 rounded-card bg-cinnabar px-6 font-sans text-[15px] font-medium text-paper transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-cinnabar-hi"
            >
              从我的问题出发 →
            </button>
            <button
              type="button"
              onClick={() => scrollTo('s3')}
              className="inline-flex h-12 items-center gap-2 rounded-card border-[1.5px] border-ink bg-transparent px-6 font-sans text-[15px] font-medium text-ink transition-colors duration-200 hover:border-cinnabar hover:text-cinnabar"
            >
              从曾国藩的成长出发 →
            </button>
          </motion.div>
        </div>

        {/* 右栏：微缩人生地形图（桌面） */}
        <div className="hidden lg:block">
          <TerrainCurve variant="mini" draw className="max-h-[420px]" />
        </div>
      </div>

      {/* 向下滚动提示 */}
      <motion.div
        className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-1 text-ink-3"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ArrowDown size={18} strokeWidth={1.5} aria-hidden />
        <span className="font-sans text-[12px]">往下看</span>
      </motion.div>
    </section>
  );
}

/* ---------------- S2 课题专题入口 ---------------- */

function TopicsEntry() {
  const [active, setActive] = useState<TopicCategory[]>([...TOPIC_CATEGORIES]);

  const toggle = (c: TopicCategory) => {
    setActive((cur) => {
      const next = cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c];
      return next.length === 0 ? [c] : next; // 至少保留一类
    });
  };

  const groups = useMemo(
    () =>
      TOPIC_CATEGORIES.map((cat) => ({
        cat,
        items: topics.filter((t) => t.category === cat),
      })),
    [],
  );

  return (
    <section id="s2" aria-label="从问题出发" className="mx-auto w-full max-w-page px-4 py-16 md:px-8 md:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[320px_1fr]">
        {/* 左栏（sticky） */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="mb-4 font-serif text-[24px] font-semibold leading-[1.4] text-ink md:text-[28px]">
            从问题出发
          </h2>
          <p className="mb-6 text-[15px] leading-[1.85] text-ink-2">
            不需要先懂曾国藩。先认领一个你自己的问题。
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="按分类筛选课题">
            {TOPIC_CATEGORIES.map((cat) => (
              <FilterChip key={cat} active={active.includes(cat)} dot={CATEGORY_DOT[cat]} onClick={() => toggle(cat)}>
                {cat}
              </FilterChip>
            ))}
          </div>
        </div>

        {/* 右栏：按分类分组的纵向列表 */}
        <div>
          {groups.map(({ cat, items }) => (
            <AnimatePresence key={cat} initial={false}>
              {active.includes(cat) && (
                <motion.div
                  key={cat}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="overflow-hidden"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-20% 0px' }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="mb-2 flex items-center gap-2 pt-6 first:pt-0"
                  >
                    <span aria-hidden className="inline-block size-2 rounded-full" style={{ background: CATEGORY_DOT[cat] }} />
                    <span className="font-serif text-[15px] font-semibold text-ink-3">{cat}</span>
                    <span aria-hidden className="h-px flex-1 bg-line" />
                  </motion.div>
                  <ul>
                    {items.map((t, i) => (
                      <motion.li
                        key={t.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-10% 0px' }}
                        transition={{ duration: 0.4, delay: i * 0.07, ease: EASE }}
                      >
                        <Link
                          to={`/topics/${t.slug}`}
                          className="group relative flex min-h-16 items-center gap-4 border-b border-line px-2 py-3 transition-colors duration-200 hover:bg-paper-2"
                        >
                          <span
                            aria-hidden
                            className="absolute left-0 top-1/2 h-0 w-0.5 -translate-y-1/2 bg-cinnabar transition-[height] duration-300 ease-enter group-hover:h-full"
                          />
                          <span className="shrink-0 font-sans text-[12.5px] text-ink-3">{t.id}</span>
                          <span className="font-serif text-[17px] font-semibold leading-[1.5] text-ink transition-colors duration-200 group-hover:text-cinnabar md:text-[20px]">
                            {t.title}
                          </span>
                          <span className="ml-auto hidden shrink-0 font-sans text-[12px] text-ink-3 sm:inline">
                            {t.milestoneIds.join(' · ')}
                          </span>
                          <ArrowRight
                            size={16}
                            strokeWidth={1.5}
                            aria-hidden
                            className="shrink-0 text-ink-3 transition-[transform,color] duration-200 group-hover:translate-x-1 group-hover:text-cinnabar"
                          />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          ))}
          <p className="mt-8">
            <Link to="/topics" className="link-grow font-sans text-[15px] font-medium text-cinnabar">
              查看全部 10 个课题专题 →
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- S5 五个重点里程碑 ---------------- */

const FOCUS_YEARS: Record<string, string> = {
  M02: '1839–1842',
  M04: '1849–1853',
  M06: '1858',
  M08: '1864–1866',
  M10: '1870',
};

function FocusMilestones() {
  const items = FOCUS_MILESTONE_IDS.map((id) => getMilestone(id)!).filter(Boolean);

  return (
    <section aria-label="五个必须停留的时刻" className="mx-auto w-full max-w-page px-4 py-16 md:px-8 md:py-24">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[280px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="max-w-[280px] font-serif text-[24px] font-semibold leading-[1.4] text-ink md:text-[28px]">
            五个必须停留的时刻
          </h2>
          <p className="mt-4 max-w-[280px] text-[15px] leading-[1.85] text-ink-2">
            六十一年里，这五处转弯最值得停下来看。
          </p>
        </div>
        <ul>
          {items.map((m, i) => {
            const isM06 = m.id === 'M06';
            const oneLine = m.summary.length > 28 ? `${m.summary.slice(0, 28)}…` : m.summary;
            return (
              <motion.li
                key={m.id}
                initial={{ opacity: 0, x: -32 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-15% 0px' }}
                transition={{ duration: 0.48, delay: i * 0.1, ease: EASE }}
              >
                <Link
                  to={`/milestones/${m.slug}`}
                  className={cn(
                    'group flex items-center gap-5 border-b border-line px-2 transition-[transform,background-color] duration-200 ease-enter hover:translate-x-2 hover:bg-paper-2',
                    isM06 ? 'border-l-[3px] border-l-cinnabar py-9' : 'py-7',
                  )}
                >
                  <span
                    className={cn(
                      'shrink-0 font-serif text-[32px] font-bold leading-none tnum',
                      isM06 ? 'text-cinnabar' : 'text-gold-deep',
                    )}
                  >
                    {m.id}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        'mb-1 block font-serif text-[20px] font-semibold leading-[1.4] transition-colors duration-200 group-hover:text-cinnabar md:text-[24px]',
                        isM06 ? 'text-cinnabar' : 'text-ink',
                      )}
                    >
                      {m.title}
                      <span className="ml-3 font-sans text-[12.5px] font-normal tracking-[0.06em] text-ink-3 tnum">
                        {FOCUS_YEARS[m.id]}
                      </span>
                    </span>
                    <span className="block text-[16px] leading-[1.7] text-ink-2">{oneLine}</span>
                  </span>
                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden
                    className="ml-auto shrink-0 text-ink-3 transition-[transform,color] duration-200 group-hover:translate-x-1 group-hover:text-cinnabar"
                  />
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- S6 推荐专题（三条阅读路径） ---------------- */

const PATHS = [
  { name: '我总是半途而废', topicId: 'T02', milestoneIds: ['M03', 'M06'], band: 'var(--ink)' },
  { name: '我和周围人格格不入', topicId: 'T04', milestoneIds: ['M04', 'M06'], band: 'var(--teal)' },
  { name: '我得到了一些，却更焦虑了', topicId: 'T08', milestoneIds: ['M08', 'M10'], band: 'var(--gold)' },
];

function ReadingPaths() {
  return (
    <section aria-label="推荐阅读路径" className="mx-auto w-full max-w-page px-4 py-16 md:px-8 md:py-24">
      <h2 className="mb-10 font-serif text-[24px] font-semibold leading-[1.4] text-ink md:text-[28px]">
        不知道从哪里开始？
      </h2>
      <div className="flex flex-col gap-6 md:flex-row md:flex-wrap">
        {PATHS.map((p, i) => {
          const topic = getTopic(p.topicId)!;
          return (
            <motion.div
              key={p.topicId}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-15% 0px' }}
              transition={{ duration: 0.48, delay: i * 0.12, ease: EASE }}
              className="group relative w-full overflow-hidden rounded-card bg-paper-2 p-6 shadow-lift transition-[transform,box-shadow] duration-200 ease-enter hover:-translate-y-[3px] hover:shadow-lift-hover md:w-[320px]"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[3px] transition-[height] duration-200 group-hover:h-[4px]"
                style={{ background: p.band }}
              />
              <h3 className="mb-4 font-serif text-[20px] font-semibold leading-[1.5] text-ink">「{p.name}」</h3>
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <Link
                  to={`/topics/${topic.slug}`}
                  className="rounded-tag border border-line-strong px-2.5 py-1 font-sans text-[12.5px] text-ink-2 transition-colors hover:border-cinnabar hover:text-cinnabar"
                >
                  {topic.id} {topic.title.length > 10 ? `${topic.title.slice(0, 10)}…` : topic.title}
                </Link>
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden className="text-ink-3" />
                {p.milestoneIds.map((mid) => {
                  const m = getMilestone(mid)!;
                  return (
                    <Link
                      key={mid}
                      to={`/milestones/${m.slug}`}
                      className="rounded-tag border border-line-strong px-2.5 py-1 font-sans text-[12.5px] text-ink-2 transition-colors hover:border-cinnabar hover:text-cinnabar"
                    >
                      {mid} {m.title}
                    </Link>
                  );
                })}
              </div>
              <Link to={`/topics/${topic.slug}`} className="link-grow font-sans text-[14px] font-medium text-cinnabar">
                沿这条路读 →
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- S7 阅读方法说明 ---------------- */

const STEPS = [
  { icon: Search, name: '先认领问题', desc: '从课题专题进' },
  { icon: Route, name: '再看他怎样走过', desc: '到地图与里程碑' },
  { icon: Split, name: '对照前后变化', desc: '读"原来的自己/后来的做法"' },
  { icon: PenLine, name: '回到自己身上', desc: '每篇末尾的实践建议与延伸思考' },
];

function HowToRead() {
  return (
    <section aria-label="阅读方法" className="bg-paper-2 py-16 md:py-24">
      <div className="mx-auto w-full max-w-page px-4 md:px-8">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-[1fr_24px_1fr_24px_1fr_24px_1fr] lg:gap-x-0">
          {STEPS.flatMap((s, i) => [
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-15% 0px' }}
              transition={{ duration: 0.48, delay: i * 0.15, ease: EASE }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <s.icon size={24} strokeWidth={1.5} aria-hidden className="mb-1 text-gold" />
              <span className="font-serif text-[17px] font-semibold text-ink">{s.name}</span>
              <span className="max-w-[220px] font-sans text-[14px] leading-[1.6] text-ink-2">{s.desc}</span>
            </motion.div>,
            i < STEPS.length - 1 ? (
              <motion.svg
                key={`connector-${i}`}
                aria-hidden
                viewBox="0 0 24 8"
                className="hidden self-center lg:block"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: '-15% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.15 + 0.2 }}
              >
                <line x1="0" y1="4" x2="18" y2="4" stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="3 3" />
                <path d="M17 1 L23 4 L17 7" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
              </motion.svg>
            ) : null,
          ])}
        </div>
      </div>
    </section>
  );
}

/* ---------------- S8 来源与内容边界 ---------------- */

function SourceBoundary() {
  return (
    <section aria-label="来源与边界" className="mx-auto w-full max-w-[640px] px-6 py-16 md:py-24">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-30% 0px' }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="mb-6 font-sans text-[13px] font-medium tracking-[0.1em] text-ink-3">来源与边界</h2>
        <ul className="mb-8 space-y-4 text-[15px] leading-[1.85] text-ink-2">
          <li>
            本站内容依据 {BOOK_INFO.author}《{BOOK_INFO.title}》（{BOOK_INFO.publisher}，{BOOK_INFO.edition}，ISBN {BOOK_INFO.isbn}）整理。
          </li>
          <li>页内内容分为四层：原书摘录、事实概括、编辑解读、实践建议，均有标签标明，不会混为一谈。</li>
          <li>本站是学习性解读，不替代原书。</li>
        </ul>
        <Link to="/about" className="link-grow font-sans text-[14px] font-medium text-cinnabar">
          关于与来源 →
        </Link>
      </motion.div>
    </section>
  );
}

/* ---------------- 页面组装 ---------------- */

export default function Home() {
  return (
    <>
      <Hero />
      <TopicsEntry />
      <MapPreviewSection />
      <AxisSection />
      <FocusMilestones />
      <ReadingPaths />
      <HowToRead />
      <SourceBoundary />
    </>
  );
}
