/**
 * MiniTerrain — 专题详情页迷你地形图联动条（topic-detail.md §2）
 * 简化横向曲线（约 160px 高，仅曲线 + 11 节点，无状态带）：
 * 本专题关联节点为 linked 态（朱砂描边 + 光晕 + 入场单次脉冲），其余 dimmed。
 * 节点可点击跳 `/map?m=m0x`；hover/focus 出 tooltip（标题 + 一句话变化）。
 * Animation：进入视口曲线描绘 800ms → 关联节点 stagger 120ms 点亮；reduced-motion 直接呈现。
 *
 *   <MiniTerrain linkedIds={topic.milestoneIds} />
 */
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { getMilestone } from '@/data';

/** 节点坐标（沿用全局地形图几何，viewBox 100 100 860 190 聚焦曲线带） */
const NODE_POS: Record<string, [number, number]> = {
  M01: [165, 231],
  M02: [348, 172],
  M03: [390, 158],
  M04: [509, 242],
  M05: [551, 214],
  M06: [635, 256],
  M07: [718, 144],
  M08: [781, 137],
  M09: [823, 158],
  M10: [886, 228],
  M11: [907, 242],
};

const NODE_IDS = Object.keys(NODE_POS);

/** 平滑贝塞尔：控制点水平偏移 40%（与全局地形图一致的笔触） */
function buildPath(points: [number, number][]): string {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const dx = (x1 - x0) * 0.4;
    d += ` C ${x0 + dx} ${y0}, ${x1 - dx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

const CURVE = buildPath([
  [100, 252],
  [165, 231],
  [348, 172],
  [390, 158],
  [509, 242],
  [551, 214],
  [635, 256],
  [718, 144],
  [781, 137],
  [823, 158],
  [886, 228],
  [907, 242],
  [950, 248],
]);

const EASE_FLOW: [number, number, number, number] = [0.65, 0.05, 0.36, 1];

interface MiniTerrainProps {
  linkedIds: string[];
  className?: string;
}

export default function MiniTerrain({ linkedIds, className }: MiniTerrainProps) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const [hovered, setHovered] = useState<string | null>(null);

  const draw = reduced || inView;
  const hoveredM = hovered ? getMilestone(hovered) : null;
  const hoveredPos = hovered ? NODE_POS[hovered] : null;

  const goNode = (id: string) => navigate(`/map?m=${id.toLowerCase()}`);

  return (
    <div ref={ref} className={className}>
      <p className="mb-2 font-sans text-[13px] tracking-[0.04em] text-ink-3">
        这个问题，他一生遇见过几次
      </p>
      <div className="relative">
        <svg
          viewBox="100 100 860 190"
          role="img"
          aria-label="人生地形图缩略：十一个里程碑节点，朱砂高亮的节点与本专题相关"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          {/* 曲线（进入视口描绘 800ms） */}
          {draw && !reduced ? (
            <motion.path
              d={CURVE}
              fill="none"
              stroke="var(--ink-3)"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, ease: EASE_FLOW }}
            />
          ) : (
            <path
              d={CURVE}
              fill="none"
              stroke="var(--ink-3)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {NODE_IDS.map((id) => {
            const [x, y] = NODE_POS[id];
            const linked = linkedIds.includes(id);
            const isM06 = id === 'M06';
            const r = isM06 ? 14 : 8;
            const m = getMilestone(id);
            const node = (
              <>
                {/* linked 光晕 */}
                {linked && (
                  <circle cx={x} cy={y} r={r + 6} fill="none" stroke="var(--cinnabar)" strokeOpacity="0.2" strokeWidth="3" />
                )}
                {isM06 && (
                  <circle cx={x} cy={y} r={r + 3.5} fill="none" stroke="var(--gold)" strokeWidth="1" />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={linked ? 'var(--cinnabar)' : 'var(--paper)'}
                  stroke={linked ? 'var(--cinnabar)' : 'var(--ink-3)'}
                  strokeWidth="1.5"
                />
                {!linked && <circle cx={x} cy={y} r="2.5" fill="var(--ink-3)" />}
                <text
                  x={x}
                  y={linked ? y + 3.5 : y + r + 12}
                  textAnchor="middle"
                  fontSize={linked ? 9 : 8.5}
                  fontWeight={isM06 ? 700 : 600}
                  fontFamily="var(--font-sans)"
                  fill={linked ? 'var(--paper)' : 'var(--ink-3)'}
                >
                  {id}
                </text>
              </>
            );

            const body =
              linked && draw && !reduced ? (
                <motion.g
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: [0.4, 1.06, 1] }}
                  transition={{
                    duration: 0.6,
                    delay: 0.8 + linkedIds.indexOf(id) * 0.12,
                    times: [0, 0.7, 1],
                    ease: EASE_FLOW,
                  }}
                  style={{ transformOrigin: `${x}px ${y}px` }}
                >
                  {node}
                </motion.g>
              ) : (
                <g opacity={draw ? (linked ? 1 : 0.3) : 0}>{node}</g>
              );

            return (
              <g
                key={id}
                role="link"
                tabIndex={0}
                aria-label={`${id} ${m?.title ?? ''}${linked ? '（与本专题相关）' : ''}，在人生地图中查看`}
                className="cursor-pointer focus:outline-none"
                onClick={() => goNode(id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    goNode(id);
                  }
                }}
                onMouseEnter={() => setHovered(id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(id)}
                onBlur={() => setHovered(null)}
              >
                <title>{`${id} ${m?.title ?? ''}：${m?.summary ?? ''}`}</title>
                {body}
              </g>
            );
          })}
        </svg>

        {/* hover tooltip：标题 + 一句话变化 */}
        {hoveredM && hoveredPos && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 w-52 -translate-x-1/2 rounded-card border border-line bg-paper-2 px-3 py-2 shadow-lift"
            style={{
              left: `${(((hoveredPos[0] - 100) / 860) * 100).toFixed(2)}%`,
              top: `${(((hoveredPos[1] - 100) / 190) * 100).toFixed(2)}%`,
              transform: `translate(-50%, ${hoveredPos[1] > 200 ? 'calc(-100% - 14px)' : '18px'})`,
            }}
          >
            <p className="font-serif text-[13px] font-semibold text-ink">
              {hoveredM.id} {hoveredM.title}
            </p>
            <p className="mt-0.5 text-[12px] leading-[1.6] text-ink-2">{hoveredM.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}
