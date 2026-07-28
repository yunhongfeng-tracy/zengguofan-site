/**
 * MapPage `/map` — 人生地形图（全站核心视觉资产，map.md）
 *
 * 桌面（≥1024px）：横向人生地形图（DesktopTerrain）+ 节点详情通栏面板
 * 移动（<1024px）：纵向人生山路（MobileMountain）+ 原地展开变化卡
 *
 * 状态与 URL 同步：?m=m06（选中节点）/ ?topic=t04（专题联动）/ ?f=peak,valley（筛选），
 * 并持久化到 localStorage（zgf:map-state）。
 * 本文件只使用 framer-motion；GSAP 隔离在 components/map/MobileMountain。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, ListFilter, X } from 'lucide-react';
import {
  FOCUS_MILESTONE_IDS, getMilestone, getTopic, milestones, topics,
} from '@/data';
import FilterChip from '@/components/FilterChip';
import MilestoneNode from '@/components/MilestoneNode';
import { useReadProgress } from '@/hooks/useReadProgress';
import DesktopTerrain from '@/components/map/DesktopTerrain';
import MobileMountain from '@/components/map/MobileMountain';
import Legend from '@/components/map/Legend';
import NodeDetail from '@/components/map/NodeDetail';
import { DESKTOP_NODES } from '@/components/map/geometry';
import type { MilestoneKind, NodeVisualState } from '@/components/map/geometry';
import { cn } from '@/lib/utils';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];
const STORE_KEY = 'zgf:map-state';

const KIND_META: { kind: MilestoneKind; label: string; dot: string }[] = [
  { kind: 'peak', label: '高峰', dot: 'var(--gold)' },
  { kind: 'valley', label: '低谷', dot: 'var(--teal)' },
  { kind: 'turn', label: '转折', dot: 'var(--cinnabar)' },
];

const M06_NOTE =
  '1858 年，曾国藩在乡居守孝中完成一生中最重要的自我调整。外部处境在谷底，内在方向从此调转。注意：这不是顿悟神话——此后他仍会反复、仍会犯错。';

export default function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<MilestoneKind[]>([]);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const initRef = useRef(false);
  const noteBarRef = useRef<HTMLDivElement>(null);
  const { isRead } = useReadProgress();

  /* ---------- 初始化：URL 优先，其次 localStorage ---------- */
  useEffect(() => {
    const m = searchParams.get('m');
    const t = searchParams.get('topic');
    const f = searchParams.get('f');
    if (m || t || f) {
      if (m) {
        const hit = getMilestone(m.length <= 4 ? m.toUpperCase() : m);
        if (hit) setSelectedId(hit.id);
      }
      if (t) {
        const hit = getTopic(t.length <= 4 ? t.toUpperCase() : t);
        if (hit) setTopicId(hit.id);
      }
      if (f) {
        const kinds = f.split(',').filter((x): x is MilestoneKind =>
          ['peak', 'valley', 'turn'].includes(x),
        );
        setFilters(kinds);
      }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') as {
          m?: string | null; topic?: string | null; f?: MilestoneKind[];
        } | null;
        if (saved) {
          if (saved.m && getMilestone(saved.m)) setSelectedId(saved.m);
          if (saved.topic && getTopic(saved.topic)) setTopicId(saved.topic);
          if (Array.isArray(saved.f)) {
            setFilters(saved.f.filter((x) => ['peak', 'valley', 'turn'].includes(x)));
          }
        }
      } catch {
        /* 静默 */
      }
    }
    initRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- 状态 → URL + localStorage ---------- */
  useEffect(() => {
    if (!initRef.current) return;
    const p = new URLSearchParams();
    if (selectedId) p.set('m', selectedId.toLowerCase());
    if (topicId) p.set('topic', topicId.toLowerCase());
    if (filters.length) p.set('f', filters.join(','));
    setSearchParams(p, { replace: true });
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ m: selectedId, topic: topicId, f: filters }));
    } catch {
      /* 静默 */
    }
  }, [selectedId, topicId, filters, setSearchParams]);

  /* ---------- Esc 关闭面板 ---------- */
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const onSelect = (id: string) => setSelectedId((cur) => (cur === id ? null : id));

  const toggleFilter = (k: MilestoneKind) =>
    setFilters((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  const topicMilestoneIds = useMemo(
    () => (topicId ? getTopic(topicId)?.milestoneIds ?? [] : null),
    [topicId],
  );
  const activeTopic = topicId ? getTopic(topicId) : undefined;

  const stateOf = (id: string): NodeVisualState => {
    if (selectedId === id) return 'selected';
    const node = DESKTOP_NODES.find((n) => n.id === id);
    const filterMiss = !!node && filters.length > 0 && !node.kinds.some((k) => filters.includes(k));
    const topicMiss = topicMilestoneIds !== null && !topicMilestoneIds.includes(id);
    if (filterMiss || topicMiss) return 'dimmed';
    if (topicMilestoneIds?.includes(id)) return 'linked';
    if (isRead(id)) return 'visited';
    return 'default';
  };

  const anyMatch = milestones.some((m) => stateOf(m.id) !== 'dimmed');

  const onTopicChange = (value: string) => {
    setTopicId(value || null);
    if (value) {
      requestAnimationFrame(() =>
        noteBarRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-map px-4 py-12 md:px-8 md:py-16">
      {/* ---------- 页头 ---------- */}
      <header className="mb-8 md:mb-10">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: EASE }}
          className="mb-4 font-serif text-[30px] font-bold leading-[1.35] tracking-[0.02em] text-ink md:text-[40px] md:leading-[1.3]"
        >
          人生地形图
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.1, ease: EASE }}
          className="max-w-[640px] text-[16px] leading-[1.85] text-ink-2 md:text-[17px]"
        >
          曲线的高低是外部处境，不是人格的高低。真正的变化，写在下面的三条带里。
        </motion.p>
      </header>

      {/* ---------- 控件：移动端收纳进可展开条 ---------- */}
      <button
        type="button"
        aria-expanded={controlsOpen}
        onClick={() => setControlsOpen((v) => !v)}
        className="mb-4 inline-flex items-center gap-2 rounded-tag border border-line-strong px-3 py-2 font-sans text-[13px] text-ink-2 lg:hidden"
      >
        <ListFilter size={15} strokeWidth={1.5} aria-hidden />
        筛选与专题联动
        <ChevronDown size={14} strokeWidth={1.5} aria-hidden className={cn('transition-transform', controlsOpen && 'rotate-180')} />
      </button>

      <div className={cn('flex-wrap items-center gap-x-2.5 gap-y-3', controlsOpen ? 'mb-6 flex' : 'hidden', 'lg:mb-8 lg:flex')}>
        {/* 筛选 */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="按处境类型筛选">
          <FilterChip active={filters.length === 0} onClick={() => setFilters([])}>
            全部
          </FilterChip>
          {KIND_META.map(({ kind, label, dot }) => (
            <FilterChip key={kind} active={filters.includes(kind)} dot={dot} onClick={() => toggleFilter(kind)}>
              {label}
            </FilterChip>
          ))}
        </div>

        <span aria-hidden className="hidden h-5 w-px bg-line-strong lg:block" />

        {/* 专题联动 */}
        <label className="flex items-center gap-2 font-sans text-[13px] text-ink-2">
          从问题出发
          <select
            value={topicId ?? ''}
            onChange={(e) => onTopicChange(e.target.value)}
            aria-label="选择专题，联动高亮相关里程碑"
            className="h-8 rounded-tag border border-line-strong bg-paper px-2 font-sans text-[12.5px] text-ink transition-colors hover:border-cinnabar focus-visible:border-cinnabar"
          >
            <option value="">全部专题</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} {t.title}
              </option>
            ))}
          </select>
        </label>

        {/* 图例 */}
        <div className="relative ml-auto">
          <button
            type="button"
            data-legend-toggle
            aria-expanded={legendOpen}
            onClick={() => setLegendOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-tag border border-line-strong px-3 py-1.5 font-sans text-[12.5px] text-ink-2 transition-colors hover:border-cinnabar hover:text-cinnabar"
          >
            图例
            {legendOpen ? <ChevronUp size={13} strokeWidth={1.5} aria-hidden /> : <ChevronDown size={13} strokeWidth={1.5} aria-hidden />}
          </button>
          <Legend open={legendOpen} onClose={() => setLegendOpen(false)} />
        </div>
      </div>

      {/* ---------- 专题联动说明条 ---------- */}
      {activeTopic && (
        <div
          ref={noteBarRef}
          className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card border-l-[3px] border-cinnabar bg-[rgba(164,52,42,.05)] px-4 py-3"
        >
          <span className="font-sans text-[13px] leading-[1.7] text-ink">
            与『{activeTopic.id} {activeTopic.title}』相关：
            <strong className="font-semibold text-cinnabar">{activeTopic.milestoneIds.join('、')}</strong>
            ，其余节点已弱化。
          </span>
          <button
            type="button"
            onClick={() => setTopicId(null)}
            className="ml-auto inline-flex items-center gap-1 font-sans text-[12px] text-ink-3 transition-colors hover:text-cinnabar"
          >
            <X size={12} strokeWidth={1.5} aria-hidden /> 清除联动
          </button>
        </div>
      )}

      {/* ---------- 空筛选态 ---------- */}
      {!anyMatch && (
        <div className="mb-6 rounded-card bg-paper-2 px-4 py-3 font-sans text-[13px] text-ink-2">
          当前筛选没有匹配的里程碑。试试取消一个条件。
          <button type="button" onClick={() => setFilters([])} className="ml-2 text-cinnabar underline underline-offset-2">
            取消筛选
          </button>
        </div>
      )}

      {/* ---------- 桌面端：横向人生地形图 ---------- */}
      <section aria-label="人生地形图（横向）" className="relative hidden lg:block">
        <DesktopTerrain selectedId={selectedId} stateOf={stateOf} onSelect={onSelect} />

        {/* M06 说明卡（置于图下方，避免遮挡右侧节点标签） */}
        <div className="mt-4 rounded-card border-l-[3px] border-cinnabar bg-paper-2 p-4 shadow-lift">
          <span className="mb-1.5 block font-sans text-[12px] font-medium tracking-[0.06em] text-cinnabar">
            中轴 · 大悔大悟
          </span>
          <p className="max-w-[860px] font-serif text-[15px] leading-[1.8] text-ink">{M06_NOTE}</p>
        </div>

        {/* 节点详情通栏面板 */}
        <AnimatePresence>
          {selectedId && (
            <motion.div
              key="panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="mt-6 rounded-card bg-paper-2 p-6 shadow-lift md:p-8">
                <motion.div
                  key={selectedId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: EASE }}
                >
                  <NodeDetail id={selectedId} onClose={() => setSelectedId(null)} />
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ---------- 移动端：纵向人生山路（独立设计） ---------- */}
      <section aria-label="人生山路（纵向）" className="lg:hidden">
        <div className="mb-6 rounded-card border-l-[3px] border-cinnabar bg-paper-2 p-4">
          <span className="mb-1.5 block font-sans text-[12px] font-medium tracking-[0.06em] text-cinnabar">
            中轴 · 大悔大悟
          </span>
          <p className="font-serif text-[15px] leading-[1.8] text-ink">{M06_NOTE}</p>
        </div>
        <MobileMountain selectedId={selectedId} stateOf={stateOf} onSelect={onSelect} />
      </section>

      {/* ---------- 页尾：读法提示 + 五个重点里程碑 ---------- */}
      <footer className="mt-16 md:mt-24">
        <div className="mb-8 rounded-card bg-paper-2 p-6 shadow-lift md:p-8">
          <span className="mb-2 block font-sans text-[12.5px] font-medium tracking-[0.06em] text-ink-2">
            建议读法
          </span>
          <p className="max-w-[760px] font-serif text-[16px] leading-[1.85] text-ink md:text-[17px]">
            先在 M06 停留，看它前后的对比；再回头读 M02–M05，看一个人怎样把自己逼到必须改变的境地；最后读
            M10–M11，看改变之后仍然存在的反复与局限。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FOCUS_MILESTONE_IDS.map((id) => {
            const m = getMilestone(id);
            const node = DESKTOP_NODES.find((n) => n.id === id);
            if (!m || !node) return null;
            return (
              <Link
                key={id}
                to={`/milestones/${m.slug}`}
                className="group rounded-card border border-line bg-paper-2 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-cinnabar hover:shadow-lift-hover"
              >
                <div className="mb-2.5 flex items-center gap-2.5">
                  <MilestoneNode
                    id={id}
                    size={28}
                    state={isRead(id) ? 'visited' : 'default'}
                    aria-label={`${id} ${m.title}`}
                  />
                  <div>
                    <div className="font-serif text-[15px] font-semibold text-ink transition-colors group-hover:text-cinnabar">
                      {m.title}
                    </div>
                    <div className="tnum font-sans text-[11px] text-ink-3">{node.years}</div>
                  </div>
                </div>
                <p className="line-clamp-2 text-[13px] leading-[1.7] text-ink-2">{m.summary}</p>
              </Link>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
