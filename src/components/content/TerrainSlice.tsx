/**
 * TerrainSlice — 里程碑页头底图：该里程碑在地形图上的局部曲线切片（milestone-detail.md §1）
 * 宽 100% 高 120px，本节点朱砂高亮；点击进入 `/map?m=mXX`。
 * 风格化切片（非地图页完整几何）：低谷=灰青谷底 / 高位=金棕平台 / M06=左青右金跨中轴 / 收束=金青过渡下行。
 * Animation：曲线描绘 700ms（time-flow 缓动），reduced-motion 直接呈现。
 */
import { useId } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import type { Milestone } from '@/data/types';
import { moodOf } from './milestone-utils';

const W = 720;
const H = 120;

/** 各氛围的切片路径（viewBox 720×120）与节点位置 */
const SLICES: Record<string, { d: string; node: [number, number]; gradient: [string, string] }> = {
  valley: {
    d: 'M0 42 C110 38 190 34 260 48 C320 60 344 80 400 84 C470 88 540 62 620 50 C660 44 700 46 720 48',
    node: [400, 84],
    gradient: ['var(--teal-soft)', 'var(--teal)'],
  },
  peak: {
    d: 'M0 82 C120 78 220 62 300 46 C360 34 420 30 480 34 C560 40 640 54 720 60',
    node: [420, 31],
    gradient: ['var(--gold)', 'var(--gold-deep)'],
  },
  axis: {
    d: 'M0 44 C120 40 220 52 300 72 C340 82 380 88 420 84 C500 76 580 48 660 34 C690 29 710 28 720 28',
    node: [400, 86],
    gradient: ['var(--teal)', 'var(--gold)'],
  },
  closing: {
    d: 'M0 30 C120 26 220 30 300 40 C380 50 460 66 540 76 C610 84 680 88 720 90',
    node: [420, 58],
    gradient: ['var(--gold)', 'var(--teal)'],
  },
};

export default function TerrainSlice({ milestone }: { milestone: Milestone }) {
  const mood = moodOf(milestone.id);
  const slice = SLICES[mood];
  const gid = useId().replace(/[:]/g, '');
  const reduced = useReducedMotion();
  const [nx, ny] = slice.node;

  return (
    <Link
      to={`/map?m=${milestone.id.toLowerCase()}`}
      aria-label={`在人生地图上查看 ${milestone.id} ${milestone.title} 的位置`}
      className="group block overflow-hidden rounded-card border border-line bg-paper-2 transition-colors duration-200 hover:border-line-strong"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-[120px] w-full"
        role="img"
        aria-label={`${milestone.title}在人生地形图上的局部曲线切片`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`${gid}-stroke`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={slice.gradient[0]} />
            <stop offset="100%" stopColor={slice.gradient[1]} />
          </linearGradient>
        </defs>

        {/* 中轴线（仅 M06 可见） */}
        {mood === 'axis' && (
          <line
            x1={nx}
            y1="8"
            x2={nx}
            y2={H - 8}
            stroke="var(--cinnabar)"
            strokeWidth="1"
            strokeDasharray="3 5"
            opacity="0.55"
          />
        )}

        <motion.path
          d={slice.d}
          fill="none"
          stroke={`url(#${gid}-stroke)`}
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={
            reduced ? { duration: 0 } : { duration: 0.7, ease: [0.65, 0.05, 0.36, 1] }
          }
        />

        {/* 本节点朱砂高亮 */}
        <circle cx={nx} cy={ny} r="10" fill="none" stroke="var(--cinnabar)" strokeOpacity="0.25" strokeWidth="3" />
        <circle cx={nx} cy={ny} r="4.5" fill="var(--cinnabar)" />

        {/* hover 提示 */}
        <text
          x={W - 12}
          y={H - 12}
          textAnchor="end"
          fontSize="12"
          fontFamily="var(--font-sans)"
          fill="var(--ink-3)"
          className="transition-opacity duration-200 opacity-0 group-hover:opacity-100"
        >
          在地图上看这个位置 →
        </text>
      </svg>
    </Link>
  );
}
