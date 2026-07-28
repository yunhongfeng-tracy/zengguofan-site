/**
 * TerrainCurve — 人生地形图曲线（首页 S1 微缩版 / S3 预览版共用）
 * 几何依据 design/map.md §3.1 处境标高表（viewBox 0 0 1000 320）。
 * 纯展示组件：自身不含 GSAP；draw=true 时用 framer-motion 做入场描绘（仅用于 S1）。
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { milestones } from '@/data';

/** 曲线锚点 [x, y, altitude]（map.md §3.1；M06→M07 间插入 1861 祁门小回落） */
const ANCHORS: [number, number, number][] = [
  [80, 256, 3],
  [285, 186, 5.5],
  [348, 172, 6],
  [390, 158, 6.5],
  [509, 242, 3.5],
  [551, 214, 4.5],
  [635, 256, 3],
  [676, 206, 0],
  [718, 144, 7],
  [781, 137, 7.2],
  [823, 158, 6.5],
  [886, 228, 4],
  [907, 242, 3.5],
];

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

const NODE_YEARS: Record<string, string> = {
  M01: '1811–1838',
  M02: '1841',
  M03: '1843',
  M04: '1851–53',
  M05: '1854',
  M06: '1858',
  M07: '1860–64',
  M08: '1864–66',
  M09: '1866–68',
  M10: '1870',
  M11: '1870–72',
};

/** 平滑贝塞尔：控制点水平偏移 40% */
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

const MAIN_PATH = buildPath(ANCHORS.map(([x, y]) => [x, y]));

interface TerrainCurveProps {
  variant: 'mini' | 'full';
  draw?: boolean;
  interactive?: boolean;
  className?: string;
}

const EASE_FLOW: [number, number, number, number] = [0.65, 0.05, 0.36, 1];

export default function TerrainCurve({ variant, draw = false, interactive = false, className }: TerrainCurveProps) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const full = variant === 'full';

  const gradientStops = useMemo(() => {
    const x0 = ANCHORS[0][0];
    const x1 = ANCHORS[ANCHORS.length - 1][0];
    return ANCHORS.filter(([, , a]) => a > 0).map(([x, , a]) => ({
      offset: ((x - x0) / (x1 - x0)) * 100,
      color: a >= 6 ? 'var(--gold)' : 'var(--teal)',
    }));
  }, []);

  const goNode = (id: string) => {
    if (interactive) navigate(`/map?m=${id.toLowerCase()}`);
  };

  const nodeKeywords = (id: string) => {
    const m = milestones.find((x) => x.id === id);
    return m ? [...m.situationKeywords.slice(0, 2), ...m.adjustmentKeywords.slice(0, 1)].join(' · ') : '';
  };

  return (
    <svg
      viewBox="0 0 1000 320"
      role="img"
      aria-label="曾国藩人生地形图预览：1811 至 1872 年的处境曲线，含十一个里程碑与 1858 年大悔大悟中轴"
      className={className}
      style={{ width: '100%', height: 'auto' }}
    >
      <defs>
        <linearGradient id="terrainStroke" x1="0" y1="0" x2="1" y2="0">
          {gradientStops.map((s, i) => (
            <stop key={i} offset={`${s.offset}%`} stopColor={s.color} />
          ))}
        </linearGradient>
        <linearGradient id="terrainFill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(168,126,63,.10)" />
          <stop offset="100%" stopColor="rgba(93,109,107,.10)" />
        </linearGradient>
        <linearGradient id="terrainAxisFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="72%" stopColor="#fff" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="terrainAxisMask">
          <rect x="0" y="0" width="1000" height="320" fill="url(#terrainAxisFade)" />
        </mask>
        <linearGradient id="terrainBandGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(93,109,107,.10)" />
          <stop offset="68%" stopColor="rgba(93,109,107,.12)" />
          <stop offset="100%" stopColor="rgba(85,73,58,.20)" />
        </linearGradient>
      </defs>

      <path d={`${MAIN_PATH} L 907 272 L 80 272 Z`} fill="url(#terrainFill)" stroke="none" />
      <line x1="60" y1="272" x2="940" y2="272" stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
      {full && (
        <text x="942" y="276" fontSize="10" fontFamily="var(--font-sans)" fill="var(--ink-3)">
          外部处境基线
        </text>
      )}

      <path d="M 907 242 C 940 244, 970 246, 996 248" fill="none" stroke="var(--teal)" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.5" />
      {full && (
        <text x="940" y="234" fontSize="10.5" fontFamily="var(--font-sans)" fill="var(--ink-3)">
          1872 · 卒于任上
        </text>
      )}

      <g mask="url(#terrainAxisMask)">
        <line x1="635" y1="26" x2="635" y2="300" stroke="var(--cinnabar)" strokeWidth="1.5" strokeDasharray="6 4" />
      </g>
      <rect x="626" y="6" width="18" height="18" rx="2" fill="var(--cinnabar)" />
      {full && (
        <text x="643" y="44" fontSize="11" fontWeight="600" fontFamily="var(--font-sans)" fill="var(--cinnabar)">
          大悔大悟 · 1858
        </text>
      )}

      {draw && !reduced ? (
        <motion.path
          d={MAIN_PATH}
          fill="none"
          stroke="url(#terrainStroke)"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.4, ease: EASE_FLOW }}
        />
      ) : (
        <path d={MAIN_PATH} fill="none" stroke="url(#terrainStroke)" strokeWidth="2.5" strokeLinecap="round" />
      )}
      <path d={MAIN_PATH} fill="none" stroke="var(--ink)" strokeWidth="1" strokeDasharray="1 3" opacity="0.15" transform="translate(0.6,0.6)" />

      {full && (
        <g aria-hidden>
          <rect x="80" y="292" width="827" height="14" fill="url(#terrainBandGrad)" opacity="0.9" />
          <rect x="629" y="292" width="12" height="14" fill="rgba(85,73,58,.22)" />
          <rect x="632" y="296" width="6" height="6" fill="var(--cinnabar)" transform="rotate(45 635 299)" />
          <text x="82" y="288" fontSize="10" fontFamily="var(--font-sans)" fill="var(--ink-3)">
            外求 → 内省（三条状态带之一，完整版见人生地形图）
          </text>
        </g>
      )}

      {milestones.map((m, i) => {
        const [x, y] = NODE_POS[m.id];
        const isM06 = m.id === 'M06';
        const r = isM06 ? 15 : 9;
        const labelAbove = y > 220;
        const inner = (
          <>
            {isM06 && <circle cx={x} cy={y} r={r + 5.5} fill="none" stroke="var(--gold)" strokeWidth="1" />}
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={isM06 ? 'var(--cinnabar)' : 'var(--paper)'}
              stroke={isM06 ? 'var(--cinnabar)' : 'var(--ink)'}
              strokeWidth="1.5"
              className="transition-colors duration-200 group-hover:stroke-cinnabar"
            />
            {!isM06 && <circle cx={x} cy={y} r="3" fill="var(--ink)" className="transition-colors duration-200 group-hover:fill-cinnabar" />}
            <text
              x={x}
              y={isM06 ? y + 4 : y + r + 12}
              textAnchor="middle"
              fontSize={isM06 ? 10 : 9}
              fontWeight={isM06 ? 700 : 600}
              fontFamily="var(--font-sans)"
              fill={isM06 ? 'var(--paper)' : 'var(--ink-2)'}
            >
              {m.id}
            </text>
            {full && (
              <>
                <text
                  x={x}
                  y={labelAbove && !isM06 ? y - r - 18 : y + r + 26}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="600"
                  fontFamily="var(--font-serif)"
                  fill="var(--ink)"
                  className="transition-colors duration-200 group-hover:fill-cinnabar"
                >
                  {m.title}
                </text>
                <text
                  x={x}
                  y={labelAbove && !isM06 ? y - r - 5 : y + r + 39}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="var(--font-sans)"
                  fill="var(--ink-3)"
                  className="tnum"
                >
                  {NODE_YEARS[m.id]}
                </text>
              </>
            )}
          </>
        );

        const body = draw && !reduced ? (
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 1.1 + i * 0.08 }}
            style={{ transformOrigin: `${x}px ${y}px` }}
          >
            {inner}
          </motion.g>
        ) : (
          <g>{inner}</g>
        );

        if (!interactive) return <g key={m.id}>{body}</g>;
        return (
          <g
            key={m.id}
            role="link"
            tabIndex={0}
            aria-label={`${m.id} ${m.title}：${nodeKeywords(m.id)}`}
            className="group cursor-pointer"
            onClick={() => goNode(m.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                goNode(m.id);
              }
            }}
          >
            <title>{`${m.id} ${m.title} · ${nodeKeywords(m.id)}`}</title>
            {body}
          </g>
        );
      })}

      {draw && !reduced && (
        <motion.circle
          cx={635}
          cy={256}
          r={15}
          fill="none"
          stroke="var(--cinnabar)"
          strokeWidth="2"
          initial={{ scale: 1, opacity: 0 }}
          animate={{ scale: [1, 1.06, 1], opacity: [0, 0.9, 0] }}
          transition={{ duration: 0.6, delay: 2.1, times: [0, 0.5, 1] }}
          style={{ transformOrigin: '635px 256px' }}
        />
      )}
    </svg>
  );
}
