/**
 * 课题列表 `/topics`（topics.md）
 * 页头（问题式引导 + 统计行）→ sticky 工具栏（分类 FilterChip / 搜索 / 只看收藏 / 只看未读）
 * → 专题列表（桌面行式卡片、移动标准 TopicCard，FLIP 重排）→ 空态 → 页尾去地图引导。
 * 状态同步 URL query：?cat=&q=&fav=1&unread=1。
 */
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { topics, TOPIC_CATEGORIES } from '@/data';
import type { TopicCategory } from '@/data/types';
import TopicCard from '@/components/TopicCard';
import EmptyState from '@/components/EmptyState';
import TopicsToolbar from '@/components/topics/TopicsToolbar';
import TopicRowCard from '@/components/topics/TopicRowCard';
import { useFavorites } from '@/hooks/useFavorites';
import { useReadProgress } from '@/hooks/useReadProgress';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

/** URL query 分类值 ↔ 分类名（design.md §7：?cat=self） */
const CAT_TO_SLUG: Record<TopicCategory, string> = {
  自我与成长: 'self',
  关系与处事: 'relations',
  权力与声誉: 'power',
  局限与安放: 'limits',
};
const SLUG_TO_CAT: Record<string, TopicCategory> = Object.fromEntries(
  TOPIC_CATEGORIES.map((c) => [CAT_TO_SLUG[c], c]),
) as Record<string, TopicCategory>;

export default function TopicsPage() {
  const [params, setParams] = useSearchParams();
  const { isFavorite } = useFavorites();
  const { isRead } = useReadProgress();

  const cat: TopicCategory | null = SLUG_TO_CAT[params.get('cat') ?? ''] ?? null;
  const q = params.get('q') ?? '';
  const favOnly = params.get('fav') === '1';
  const unreadOnly = params.get('unread') === '1';

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return topics.filter((t) => {
      if (cat && t.category !== cat) return false;
      if (favOnly && !isFavorite(t.id)) return false;
      if (unreadOnly && isRead(t.id)) return false;
      if (kw) {
        const hay = [t.title, t.question, t.category, ...t.symptoms].join(' ').toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [cat, q, favOnly, unreadOnly, isFavorite, isRead]);

  const hasFilter = cat !== null || q.trim() !== '' || favOnly || unreadOnly;
  const reset = () => setParams(new URLSearchParams(), { replace: true });

  return (
    <div>
      {/* 1. 页头 */}
      <header className="mx-auto w-full max-w-page px-4 pb-10 pt-16 md:px-8 md:pt-24">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="mb-4 font-serif text-[30px] font-bold leading-[1.35] tracking-[0.02em] text-ink md:text-[40px] md:leading-[1.3]"
        >
          人生课题
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
          className="mb-3 max-w-reading text-[17px] leading-[1.85] text-ink-2"
        >
          十个从现代人处境出发的问题。每一个，曾国藩都用几十年时间试错过。
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="font-sans text-[13px] tracking-[0.04em] text-ink-3"
        >
          10 个专题 · 4 个分类 · 与 11 个里程碑双向关联
        </motion.p>
      </header>

      {/* 2. 工具栏（sticky） */}
      <TopicsToolbar
        cat={cat}
        onCatChange={(c) => update({ cat: c ? CAT_TO_SLUG[c] : null })}
        query={q}
        onQueryChange={(v) => update({ q: v })}
        favOnly={favOnly}
        onFavOnlyChange={(v) => update({ fav: v ? '1' : null })}
        unreadOnly={unreadOnly}
        onUnreadOnlyChange={(v) => update({ unread: v ? '1' : null })}
      />

      {/* 3. 专题列表 */}
      <section aria-label="专题列表" className="mx-auto w-full max-w-page px-4 py-12 md:px-8">
        {filtered.length === 0 ? (
          <EmptyState
            message="没有匹配的专题，换个关键词试试。"
            resetLabel="清除条件"
            onReset={hasFilter ? reset : undefined}
          />
        ) : (
          <div className="mx-auto max-w-[880px]">
            {/* 桌面：行式卡片（FLIP 重排 300ms） */}
            <motion.ul layout className="hidden flex-col gap-4 md:flex">
              <AnimatePresence mode="popLayout" initial={false}>
                {filtered.map((t, i) => (
                  <motion.li
                    key={t.id}
                    layout="position"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-18% 0px' }}
                    exit={{ opacity: 0, transition: { duration: 0.18 } }}
                    transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.07, ease: EASE }}
                  >
                    <TopicRowCard topic={t} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
            {/* 移动：标准 TopicCard */}
            <motion.ul layout className="flex flex-col gap-5 md:hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                {filtered.map((t, i) => (
                  <motion.li
                    key={t.id}
                    layout="position"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-18% 0px' }}
                    exit={{ opacity: 0, transition: { duration: 0.18 } }}
                    transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.07, ease: EASE }}
                  >
                    <TopicCard topic={t} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </div>
        )}
      </section>

      {/* 4. 页尾引导 */}
      <section className="bg-paper-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.4, ease: EASE }}
          className="mx-auto flex w-full max-w-page flex-col items-center gap-3 px-4 py-16 text-center md:px-8"
        >
          <p className="font-serif text-[19px] leading-[1.6] text-ink">问题都看完了？</p>
          <Link
            to="/map"
            className="link-grow inline-flex items-center gap-2 font-sans text-[15px] text-cinnabar hover:text-cinnabar-hi"
          >
            去看这些问题在一个人的一生里怎样分布
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
