/**
 * SvgMilestoneNode — 地形图/山路内的 SVG 里程碑节点（map.md §4.1 节点状态机）
 *
 * 状态：default / hover·focus（朱砂描边 + 外扩 4px 虚线圆环）/ selected（朱砂实心 + 8px 光晕）
 * / linked（朱砂描边 + 2.4s 扩散环脉冲，reduced-motion 时静态双圈）/ visited（金棕描边 + 小勾）
 * / dimmed（opacity .25，仍可 focus）。
 *
 * M06 专属：朱砂实心 + 双层外圈（内 1.5px 朱砂 / 外 1px 金棕），编号 700。
 * 键盘可达：<g role="button" tabIndex={0}>，Enter/Space 激活。
 */
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { NodeVisualState } from './geometry';

interface SvgMilestoneNodeProps {
  id: string;
  x: number;
  y: number;
  r: number; // 半径（桌面 14 / 重点 16 / M06 20；移动 18）
  state: NodeVisualState;
  isKey?: boolean; // 编号下方 2px 短横
  years?: string; // 编号下第二行年份（桌面）
  title: string;
  labelAbove?: boolean;
  showLabel?: boolean; // 桌面显示标题+年份；移动端只留 aria
  selected?: boolean;
  onActivate: (id: string) => void;
  onHover?: (id: string | null) => void;
  entranceDelay?: number; // 首屏 stagger（秒）；<0 = 不做入场动画
  smilPulse?: boolean; // linked 脉冲用 SMIL（移动端 GSAP 树内禁用 framer-motion）
}

export default function SvgMilestoneNode({
  id,
  x,
  y,
  r,
  state,
  isKey = false,
  years,
  title,
  labelAbove = false,
  showLabel = true,
  onActivate,
  onHover,
  entranceDelay = -1,
  smilPulse = false,
}: SvgMilestoneNodeProps) {
  const reduced = useReducedMotion();
  const [hot, setHot] = useState(false); // hover 或 focus

  const isM06 = id === 'M06';
  const dimmed = state === 'dimmed';
  const selected = state === 'selected';
  const linked = state === 'linked';
  const visited = state === 'visited';
  const filled = selected || isM06;

  const stroke = filled || linked ? 'var(--cinnabar)' : visited ? 'var(--gold)' : 'var(--ink)';
  const fill = filled ? 'var(--cinnabar)' : 'var(--paper)';
  const numFill = filled ? 'var(--paper)' : hot ? 'var(--cinnabar)' : 'var(--ink-2)';
  const ringColor = hot || selected || linked ? 'var(--cinnabar)' : stroke;

  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate(id);
    }
  };

  const body = (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${id} ${title}${years ? `（${years}）` : ''}${dimmed ? '，当前筛选下已弱化' : ''}`}
      aria-pressed={selected}
      aria-disabled={dimmed}
      className="map-svg-node cursor-pointer"
      style={{ outline: 'none' }}
      opacity={dimmed ? 0.25 : 1}
      onClick={() => onActivate(id)}
      onKeyDown={onKey}
      onMouseEnter={() => { setHot(true); onHover?.(id); }}
      onMouseLeave={() => { setHot(false); onHover?.(null); }}
      onFocus={() => { setHot(true); onHover?.(id); }}
      onBlur={() => { setHot(false); onHover?.(null); }}
    >
      <title>{`${id} ${title}${years ? ` · ${years}` : ''}`}</title>

      {/* 触控热区（≥44px） */}
      <circle cx={x} cy={y} r={Math.max(r + 8, 22)} fill="transparent" />

      {/* selected 8px 光晕 */}
      {selected && (
        <circle cx={x} cy={y} r={r + 8} fill="none" stroke="var(--cinnabar)" strokeOpacity="0.18" strokeWidth="6" />
      )}

      {/* linked 扩散环脉冲（2.4s 一轮；reduced-motion → 静态双圈） */}
      {linked &&
        (reduced ? (
          <>
            <circle cx={x} cy={y} r={r + 4} fill="none" stroke="var(--cinnabar)" strokeWidth="1.5" />
            <circle cx={x} cy={y} r={r + 8} fill="none" stroke="var(--cinnabar)" strokeOpacity="0.5" strokeWidth="1" />
          </>
        ) : smilPulse ? (
          <circle cx={x} cy={y} r={r + 3} fill="none" stroke="var(--cinnabar)" strokeWidth="1.5">
            <animate attributeName="r" values={`${r + 3};${(r + 3) * 1.5};${(r + 3) * 1.5}`}
              keyTimes="0;0.5;1" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0;0" keyTimes="0;0.5;1"
              dur="2.4s" repeatCount="indefinite" />
          </circle>
        ) : (
          <motion.circle
            cx={x} cy={y} r={r + 3}
            fill="none" stroke="var(--cinnabar)" strokeWidth="1.5"
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.2, ease: 'easeOut' }}
            style={{ transformOrigin: `${x}px ${y}px` }}
          />
        ))}

      {/* hover/focus 外扩 4px 虚线圆环 */}
      {hot && !selected && (
        <circle
          cx={x} cy={y} r={r + 4}
          fill="none" stroke="var(--cinnabar)" strokeWidth="1.5" strokeDasharray="2 3"
        />
      )}

      {/* M06 双层外圈：外 1px 金棕 */}
      {isM06 && <circle cx={x} cy={y} r={r + 3.5} fill="none" stroke="var(--gold)" strokeWidth="1" />}

      {/* 本体 */}
      <circle
        cx={x} cy={y} r={r}
        fill={fill} stroke={ringColor} strokeWidth={isM06 ? 1.5 : 1.5}
        style={{ transition: 'stroke 240ms, fill 240ms' }}
      />
      {/* 未填充时的内实心点 */}
      {!filled && (
        <circle cx={x} cy={y} r={r * 0.22} fill={visited ? 'var(--gold)' : 'var(--ink)'}
          style={{ transition: 'fill 240ms' }} />
      )}

      {/* 编号（visited 时前置 1px 小勾） */}
      {visited && !filled && (
        <path
          d={`M ${x - r * 0.52} ${y + r * 0.34} l ${r * 0.14} ${r * 0.14} l ${r * 0.24} -${r * 0.28}`}
          fill="none" stroke="var(--gold)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
        />
      )}
      <text
        x={x} y={filled ? y + r * 0.18 : y + r * 0.36}
        textAnchor="middle"
        fontSize={filled ? r * 0.52 : r * 0.46}
        fontWeight={isM06 ? 700 : 600}
        fontFamily="var(--font-sans)"
        fill={numFill}
        style={{ transition: 'fill 240ms' }}
      >
        {id}
      </text>
      {/* 重点里程碑：编号下 2px 短横 */}
      {isKey && !isM06 && (
        <line x1={x - 5} y1={y + r * 0.62} x2={x + 5} y2={y + r * 0.62}
          stroke={filled ? 'var(--paper)' : 'var(--ink-3)'} strokeWidth="2" />
      )}

      {/* 节点标签：标题 + 年份（低谷放上方避免压曲线） */}
      {showLabel && (
        <>
          <text
            x={x} y={labelAbove ? y - r - 22 : y + r + 22}
            textAnchor="middle"
            fontSize="14" fontWeight="600" fontFamily="var(--font-serif)"
            fill={hot || selected ? 'var(--cinnabar)' : 'var(--ink)'}
            style={{ transition: 'fill 240ms' }}
          >
            {title}
          </text>
          {years && (
            <text
              x={x} y={labelAbove ? y - r - 8 : y + r + 37}
              textAnchor="middle"
              fontSize="12" fontFamily="var(--font-sans)" fill="var(--ink-3)"
              className="tnum"
            >
              {years}
            </text>
          )}
        </>
      )}
    </g>
  );

  // 首屏入场：scale 0→1 spring（reduced-motion 直接呈现）
  if (entranceDelay >= 0 && !reduced) {
    return (
      <motion.g
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18, delay: entranceDelay }}
        style={{ transformOrigin: `${x}px ${y}px` }}
      >
        {body}
      </motion.g>
    );
  }
  return body;
}
