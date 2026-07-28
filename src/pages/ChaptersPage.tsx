/**
 * 章节导读 `/chapters` — 四卷 17 章目录（chapters.md）
 * 页头（H1+引句+书目行）→ 卷结构总览（四段横条，点击平滑滚动）
 * → 按卷分组的章行卡手风琴（小节列表 + 里程碑/专题链接）→ 页尾提示卡。
 * 不展示整章原文；第 9/10 章页码顺序按数据呈现（原书如此），不"修正"。
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen } from 'lucide-react';
import { chapters, BOOK_INFO } from '@/data';
import type { Chapter } from '@/data/types';
import ChapterRow from '@/components/content/ChapterRow';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

/** 卷元信息（chapters.md §2）：卷色 卷一金 / 卷二青 / 卷三金 / 卷四青 */
const VOLUME_META = [
  {
    match: '第一卷',
    mark: 1,
    name: '卷一 · 京官时代',
    years: '1811–1852',
    gist: '一个笨小孩如何把自己改造成“圣人”学徒',
    color: 'var(--gold-deep)',
  },
  {
    match: '第二卷',
    mark: 2,
    name: '卷二 · 湘军崛起',
    years: '1852–1864',
    gist: '从文官到统帅：绝境、悔悟与重建',
    color: 'var(--teal)',
  },
  {
    match: '第三卷',
    mark: 3,
    name: '卷三 · 总督生涯',
    years: '1864–1870',
    gist: '位极人臣之后的克制与开拓',
    color: 'var(--gold-deep)',
  },
  {
    match: '第四卷',
    mark: 4,
    name: '卷四 · 最后岁月',
    years: '1870–1872',
    gist: '声名崩塌与接受局限',
    color: 'var(--teal)',
  },
];

interface VolumeGroup {
  meta: (typeof VOLUME_META)[number];
  index: number;
  chapters: Chapter[];
}

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

export default function ChaptersPage() {
  const volumes: VolumeGroup[] = useMemo(
    () =>
      VOLUME_META.map((meta, index) => ({
        meta,
        index,
        chapters: chapters.filter((c) => c.volume.startsWith(meta.match)),
      })).filter((v) => v.chapters.length > 0),
    [],
  );
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto w-full max-w-page px-4 pb-24 md:px-8">
      {/* ---------------- 页头 ---------------- */}
      <header className="max-w-reading pt-10 md:pt-14">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="font-serif text-[30px] font-bold leading-[1.35] tracking-[0.02em] text-ink md:text-[40px] md:leading-[1.3]"
        >
          章节导读
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
          className="mt-4 text-[16px] leading-[1.85] text-ink-2 md:text-[17px]"
        >
          网站按“问题”和“里程碑”组织，原书按时间组织。这一页是两种读法之间的桥。
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-3 font-sans text-[13px] leading-[1.6] text-ink-3"
        >
          {BOOK_INFO.author}《{BOOK_INFO.title}》 · {BOOK_INFO.publisher} · {BOOK_INFO.edition} ·
          ISBN {BOOK_INFO.isbn}
        </motion.p>
      </header>

      {/* ---------------- 卷结构总览 ---------------- */}
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
        variants={{ show: { transition: { staggerChildren: 0.1 } } }}
        className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
        role="navigation"
        aria-label="卷结构总览"
      >
        {volumes.map(({ meta, index, chapters: volChapters }) => (
          <motion.button
            key={meta.match}
            type="button"
            onClick={() => scrollToId(`vol-${index + 1}`)}
            variants={{
              hidden: { opacity: 0, y: 24 },
              show: { opacity: 1, y: 0, transition: { duration: 0.48, ease: EASE } },
            }}
            className="group flex flex-col items-start gap-2 rounded-card border border-line bg-paper-2 p-4 text-left transition-[transform,border-color,box-shadow] duration-200 ease-enter hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift md:p-5"
          >
            <img
              src={`${import.meta.env.BASE_URL}chapter-mark-${meta.mark}.svg`}
              alt=""
              aria-hidden
              className="size-12 transition-transform duration-200 group-hover:scale-105"
              loading="lazy"
            />
            <span className="font-serif text-[17px] font-semibold leading-[1.4] text-ink md:text-[19px]">
              {meta.name}
            </span>
            <span className="tnum font-sans text-[12.5px] tracking-[0.04em] text-ink-3">
              {meta.years} · 第{volChapters[0]?.order}–{volChapters[volChapters.length - 1]?.order}章
            </span>
            <span className="text-[13px] leading-[1.7] text-ink-2 md:text-[14px]">{meta.gist}</span>
          </motion.button>
        ))}
      </motion.div>

      {/* ---------------- 章节目录（按卷分组） ---------------- */}
      <div className="mt-16 space-y-16">
        {volumes.map(({ meta, index, chapters: volChapters }) => (
          <section key={meta.match} id={`vol-${index + 1}`} aria-labelledby={`vol-${index + 1}-h`} className="scroll-mt-24">
            {/* 卷头：3px 卷色竖线 + 卷名 + 卷旨 + 地图链接 */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.48, ease: EASE }}
              className="relative mb-6 pl-5"
            >
              <motion.span
                aria-hidden
                className="absolute inset-y-1 left-0 w-[3px] origin-top"
                style={{ background: meta.color }}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, margin: '-12% 0px' }}
                transition={{ duration: 0.3, ease: EASE }}
              />
              <h2
                id={`vol-${index + 1}-h`}
                className="font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
              >
                {meta.name}
              </h2>
              <p className="mt-1.5 text-[14px] leading-[1.7] text-ink-2">{meta.gist}</p>
              <Link
                to="/map"
                className="link-grow mt-2 inline-block font-sans text-[13px] text-cinnabar"
              >
                在地图上是这段 →
              </Link>
            </motion.div>

            {/* 章行卡 */}
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-8% 0px' }}
              variants={{ show: { transition: { staggerChildren: 0.06 } } }}
              className="rounded-card border border-line"
            >
              {volChapters.map((c) => (
                <motion.div
                  key={c.id}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
                  }}
                >
                  <ChapterRow
                    chapter={c}
                    open={openId === c.id}
                    onToggle={() => setOpenId((cur) => (cur === c.id ? null : c.id))}
                  />
                </motion.div>
              ))}
            </motion.div>
          </section>
        ))}
      </div>

      {/* ---------------- 页尾提示卡 ---------------- */}
      <motion.aside
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.48, ease: EASE }}
        className="mt-16 flex flex-col items-start gap-4 rounded-card bg-paper-2 p-6 md:flex-row md:items-center md:justify-between md:p-8"
      >
        <div className="flex items-start gap-3">
          <BookOpen size={20} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-gold-deep" />
          <p className="max-w-[52ch] text-[15px] leading-[1.85] text-ink-2">
            想读原文？请通过正规渠道购买原书。本站所有导读与解读不替代原书内容。
          </p>
        </div>
        <Link
          to="/about"
          className="link-grow inline-flex shrink-0 items-center gap-1 font-sans text-[14px] text-cinnabar"
        >
          了解本站的内容产生方式
          <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
        </Link>
      </motion.aside>
    </div>
  );
}
