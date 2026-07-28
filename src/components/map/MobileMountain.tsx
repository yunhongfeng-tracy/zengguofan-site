/**
 * MobileMountain — 手机端纵向「人生山路」（map.md §6，viewBox 390×2600，独立设计）
 *
 * - S 形山路主径，节点左右偏移表达处境（左=低谷，右=高峰）
 * - 山体层次随人生阶段起伏；M06（纵向 55%）横向朱砂虚线 + 山坳留白
 * - 滚动驱动路径「随走随现」（GSAP ScrollTrigger scrub 0.5；reduced-motion 全量呈现）
 * - 右侧 sticky 当前定位轨（朱砂圆点 + 阶段提示，可点击/键盘跳转）
 * - 节点点击 → 变化卡片原地展开（同时收起其他卡片）
 *
 * 动画隔离：本组件只用 GSAP + SMIL + CSS transition，不用 framer-motion。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { getMilestone } from '@/data';
import {
  M06_MOBILE_Y, MOBILE_NODES, MOBILE_STAGES, MOBILE_STATE_CARDS,
  MOUNTAIN_PASS, MOUNTAIN_TAIL, buildMountainPath, buildRidges,
} from './geometry';
import type { NodeVisualState } from './geometry';
import SvgMilestoneNode from './SvgMilestoneNode';
import NodeDetail from './NodeDetail';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const H = 2600;
const W = 390;
const pct = (v: number, base: number) => `${(v / base) * 100}%`;

interface MobileMountainProps {
  selectedId: string | null;
  stateOf: (id: string) => NodeVisualState;
  onSelect: (id: string) => void;
}

function usePrefersReduced() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fn = () => setReduced(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return reduced;
}

export default function MobileMountain({ selectedId, stateOf, onSelect }: MobileMountainProps) {
  const reduced = usePrefersReduced();
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [stage, setStage] = useState(MOBILE_STAGES[0].label);
  const progressRef = useRef(0);

  const ridges = useMemo(buildRidges, []);
  const pathD = useMemo(buildMountainPath, []);
  const prevSelected = useRef<string | null>(null);

  /* ---------- 路径随走随现（GSAP ScrollTrigger scrub 0.5） ---------- */
  useEffect(() => {
    if (reduced) return;
    const path = pathRef.current;
    const wrap = wrapRef.current;
    if (!path || !wrap) return;
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const tween = gsap.to(path, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: wrap,
        start: 'top 65%',
        end: 'bottom 85%',
        scrub: 0.5,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(path, { clearProps: 'strokeDasharray,strokeDashoffset' });
    };
  }, [reduced]);

  /* ---------- 当前定位轨：圆点随滚动移动 + 阶段提示 ---------- */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.5 - rect.top) / rect.height));
      progressRef.current = p;
      if (dotRef.current) dotRef.current.style.top = `${p * 100}%`;
      trackRef.current?.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      const y = p * H;
      const s = MOBILE_STAGES.find((st) => y <= st.yMax) ?? MOBILE_STAGES[MOBILE_STAGES.length - 1];
      setStage((prev) => (prev === s.label ? prev : s.label));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ---------- 展开卡片滚入视口（跳过首次挂载） ---------- */
  useEffect(() => {
    if (prevSelected.current === selectedId) return;
    const wasNull = prevSelected.current === null;
    prevSelected.current = selectedId;
    if (!selectedId || wasNull) return; // 初次携 ?m= 进入不强制滚动
    const el = cardRefs.current[selectedId];
    el?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [selectedId, reduced]);

  const jumpTo = (p: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const top = window.scrollY + rect.top + p * rect.height - window.innerHeight * 0.5;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-labelledby="mm-title mm-desc"
        className="block h-auto w-full"
      >
        <title id="mm-title">曾国藩人生山路（1811–1872）</title>
        <desc id="mm-desc">
          纵向山路：向下滚动，沿曾国藩的一生前行。路径偏左为低谷，偏右为高峰；
          1858 年「大悔大悟」处有一条横向朱砂虚线，是全程的中轴转折。
        </desc>

        <defs>
          <linearGradient id="mm-stroke" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="2520">
            <stop offset="120" stopColor="var(--teal)" />
            <stop offset="790" stopColor="var(--teal)" />
            <stop offset="830" stopColor="var(--gold)" />
            <stop offset="996" stopColor="var(--gold)" />
            <stop offset="1036" stopColor="var(--teal)" />
            <stop offset="1600" stopColor="var(--teal)" />
            <stop offset="1640" stopColor="var(--gold)" />
            <stop offset="2017" stopColor="var(--gold)" />
            <stop offset="2057" stopColor="var(--teal)" />
            <stop offset="2520" stopColor="var(--teal)" />
          </linearGradient>
          <linearGradient id="mm-tailfade" gradientUnits="userSpaceOnUse" x1="0" y1="2440" x2="0" y2="2520">
            <stop offset="2440" stopColor="#fff" />
            <stop offset="2520" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="mm-tailmask">
            <rect x="0" y="2400" width={W} height="200" fill="url(#mm-tailfade)" />
          </mask>
        </defs>

        {/* 山体层次（M06 山坳留白：1360–1520 不画） */}
        <g aria-hidden>
          {ridges.map((r, i) => (
            <path key={i} d={r.d} fill={r.color} opacity={r.opacity} stroke="none" />
          ))}
        </g>

        {/* 山路主径（滚动描绘） */}
        <path
          ref={pathRef}
          d={pathD}
          fill="none"
          stroke="url(#mm-stroke)"
          strokeWidth="3"
          strokeLinecap="round"
          style={reduced ? undefined : { strokeDasharray: 6000, strokeDashoffset: 6000 }}
        />
        {/* 毛边 */}
        <path d={pathD} fill="none" stroke="var(--ink)" strokeWidth="1"
          strokeDasharray="1 3" opacity="0.12" transform="translate(0.6,0.6)" aria-hidden />

        {/* 1872 虚线收尾 + 山口 */}
        <g aria-hidden mask="url(#mm-tailmask)">
          <path d={MOUNTAIN_TAIL} fill="none" stroke="var(--teal)" strokeWidth="2.5"
            strokeDasharray="3 5" strokeLinecap="round" />
        </g>
        <path d={MOUNTAIN_PASS} fill="none" stroke="var(--ink-3)" strokeWidth="1.5"
          strokeLinecap="round" opacity="0.6" aria-hidden />
        <text x="100" y="2496" fontSize="11" fontFamily="var(--font-sans)" fill="var(--ink-3)" aria-hidden>
          1872 · 卒于任上，事未竟
        </text>
        <text x="104" y="104" fontSize="11" fontFamily="var(--font-sans)" fill="var(--ink-3)" aria-hidden>
          1811 · 生于湖南湘乡
        </text>

        {/* M06 横向朱砂虚线（贯穿全宽）+ 印章 + 题字 */}
        <g aria-hidden>
          <line x1="0" y1={M06_MOBILE_Y} x2={W} y2={M06_MOBILE_Y}
            stroke="var(--cinnabar)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.85" />
          <rect x="182" y={M06_MOBILE_Y - 11} width="22" height="22" rx="2" fill="var(--cinnabar)" />
          <text x="193" y={M06_MOBILE_Y + 5} textAnchor="middle" fontSize="12" fontWeight="700"
            fontFamily="var(--font-serif)" fill="var(--paper)">
            悔
          </text>
          <text x="193" y={M06_MOBILE_Y + 34} textAnchor="middle" fontSize="14" fontWeight="700"
            fontFamily="var(--font-serif)" fill="var(--cinnabar)" letterSpacing="2">
            大悔大悟 · 1858 · 中轴转折
          </text>
        </g>

        {/* 节点引出线 */}
        <g aria-hidden>
          {MOBILE_NODES.map((n) => (
            <line
              key={`lead-${n.id}`}
              x1={n.x < 195 ? n.x + 20 : n.x - 20} y1={n.y}
              x2={n.x < 195 ? n.x + 32 : n.x - 32} y2={n.y}
              stroke="var(--line-strong)" strokeWidth="1"
              opacity={stateOf(n.id) === 'dimmed' ? 0.25 : 0.7}
            />
          ))}
        </g>

        {/* 11 个里程碑节点（36px，热区 ≥44px） */}
        {MOBILE_NODES.map((n) => {
          const m = getMilestone(n.id);
          if (!m) return null;
          return (
            <SvgMilestoneNode
              key={n.id}
              id={n.id}
              x={n.x}
              y={n.y}
              r={n.id === 'M06' ? 20 : 18}
              state={stateOf(n.id)}
              isKey={n.isKey}
              title={m.title}
              showLabel={false}
              onActivate={onSelect}
              smilPulse
            />
          );
        })}
      </svg>

      {/* ---------- HTML 覆盖层：状态卡 + 节点变化卡 ---------- */}
      <div className="pointer-events-none absolute inset-0">
        {/* 三张状态卡（色带的移动端转化） */}
        {MOBILE_STATE_CARDS.map((c) => (
          <div
            key={c.title}
            className="absolute w-[min(300px,76%)] rounded-card border-l-[3px] bg-paper-2 p-3.5 shadow-lift"
            style={{
              top: pct(c.y, H),
              transform: 'translateY(-50%)',
              borderColor: c.border,
              ...(c.side === 'right' ? { right: '3%' } : { left: '3%' }),
            }}
          >
            <div className="mb-1 font-serif text-[14px] font-semibold text-ink">{c.title}</div>
            <p className="text-[12.5px] leading-[1.7] text-ink-2">{c.text}</p>
          </div>
        ))}

        {/* 节点变化卡（点击原地展开） */}
        {MOBILE_NODES.map((n) => {
          const m = getMilestone(n.id);
          if (!m) return null;
          const st = stateOf(n.id);
          const expanded = selectedId === n.id;
          const right = n.x < 195;
          return (
            <div
              key={n.id}
              ref={(el) => { cardRefs.current[n.id] = el; }}
              className={cn(
                'pointer-events-auto absolute rounded-card border bg-paper-2 transition-opacity duration-300',
                expanded ? 'z-10 border-cinnabar shadow-lift-hover' : 'border-line shadow-lift',
                st === 'dimmed' && 'opacity-40',
                st === 'linked' && !expanded && 'border-cinnabar',
              )}
              style={{
                top: pct(n.y, H),
                transform: 'translateY(-50%)',
                width: 'min(248px, 62%)',
                ...(right ? { left: pct(n.x + 34, W) } : { right: pct(W - (n.x - 34), W) }),
              }}
            >
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => onSelect(n.id)}
                className="flex w-full items-start justify-between gap-2 p-3 text-left"
              >
                <span>
                  <span className="mb-0.5 flex items-baseline gap-2">
                    <span className={cn('font-sans text-[11px] font-bold tracking-[0.06em]', st === 'visited' ? 'text-gold' : 'text-cinnabar')}>
                      {n.id}
                    </span>
                    <span className="font-serif text-[15px] font-semibold text-ink">{m.title}</span>
                    <span className="tnum font-sans text-[10.5px] text-ink-3">{n.years}</span>
                  </span>
                  {!expanded && (
                    <span className="line-clamp-2 block text-[12.5px] leading-[1.65] text-ink-2">
                      {m.summary}
                    </span>
                  )}
                </span>
                <ChevronDown
                  size={15} strokeWidth={1.5} aria-hidden
                  className={cn('mt-1 shrink-0 text-ink-3 transition-transform duration-300', expanded && 'rotate-180 text-cinnabar')}
                />
              </button>
              <div
                className={cn(
                  'grid transition-[grid-template-rows] duration-300 ease-enter',
                  expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-line px-3 pb-3 pt-3">
                    <p className="mb-3 border-l-[3px] border-teal pl-2.5 text-[12.5px] leading-[1.7] text-ink-2">
                      <span className="mb-0.5 block font-sans text-[11px] tracking-[0.04em] text-ink-3">当时心态</span>
                      <span className="line-clamp-3">{m.mindset}</span>
                    </p>
                    <NodeDetail id={n.id} compact hideHeader />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ---------- 当前定位轨（sticky） ---------- */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="sticky top-[32vh] ml-auto mr-1.5 h-[36vh] w-6">
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label={`人生进度轨，当前：${stage}。点击或上下方向键跳转阶段`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
            className="pointer-events-auto relative mx-auto h-full w-[8px] cursor-pointer rounded-full"
            style={{ backgroundColor: 'var(--line-strong)' }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              jumpTo(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                jumpTo(Math.min(1, progressRef.current + 0.08));
              } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                jumpTo(Math.max(0, progressRef.current - 0.08));
              }
            }}
          >
            <div ref={dotRef} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
              <span className="block size-3 rounded-full bg-cinnabar shadow-lift" />
              <span className="absolute right-5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-tag border border-line bg-paper-2 px-2 py-1 font-sans text-[11px] text-ink-2 shadow-lift">
                {stage}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
