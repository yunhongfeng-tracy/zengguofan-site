/**
 * MilestoneNode — 里程碑节点（design.md §6.4，地图/卡片共用视觉语言）
 * 外圈 1.5px 描边 + 内实心点 + 编号（M01–M11）。
 *
 *   <MilestoneNode id="M06" size={40} state="active" onClick={...} aria-label="M06 大悔大悟" />
 *   <MilestoneNode id="M02" size={20} state="visited" />            // 卡片列表缩略
 *
 * state: default → hover/focus 朱砂描边外扩（CSS）| active/linked 朱砂实心+光晕 | visited 金棕描边 | dimmed 降透明度
 */
import type { KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

export type MilestoneNodeState = 'default' | 'active' | 'linked' | 'visited' | 'dimmed';

interface MilestoneNodeProps {
  id: string; // 'M01'..'M11'
  size?: number; // 地图桌面 28，M06 40，卡片列表 20
  state?: MilestoneNodeState;
  onClick?: () => void;
  className?: string;
  'aria-label'?: string;
}

export default function MilestoneNode({
  id,
  size = 28,
  state = 'default',
  onClick,
  className,
  'aria-label': ariaLabel,
}: MilestoneNodeProps) {
  const isM06 = id === 'M06';
  const active = state === 'active' || state === 'linked' || isM06;
  const visited = state === 'visited' && !active;

  const stroke = active ? 'var(--cinnabar)' : visited ? 'var(--gold)' : 'var(--ink)';
  const fill = active ? 'var(--cinnabar)' : 'var(--paper)';
  const textFill = active ? 'var(--paper)' : 'var(--ink)';
  const dotFill = active ? 'var(--paper)' : visited ? 'var(--gold)' : 'var(--ink)';

  const fontSize = size >= 40 ? 11 : size >= 28 ? 9.5 : 7;

  const node = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-hidden={!ariaLabel}
      className="block"
    >
      {/* active/linked 光晕 */}
      {active && <circle cx="20" cy="20" r="19" fill="none" stroke="var(--cinnabar)" strokeOpacity="0.18" strokeWidth="3" />}
      {/* M06 双层外圈：外 1px 金棕 */}
      {isM06 && <circle cx="20" cy="20" r="17.5" fill="none" stroke="var(--gold)" strokeWidth="1" />}
      {/* 外圈 */}
      <circle
        cx="20"
        cy="20"
        r={isM06 ? 14 : 15}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        className="transition-colors duration-200"
      />
      {/* 内实心点（非激活时显示） */}
      {!active && <circle cx="20" cy="20" r="4" fill={dotFill} />}
      {/* 编号 */}
      <text
        x="20"
        y={active ? 23.5 : 33}
        textAnchor="middle"
        fontSize={active ? fontSize + 1.5 : fontSize}
        fontWeight={isM06 ? 700 : 600}
        fontFamily="var(--font-sans)"
        fill={active ? textFill : 'var(--ink-2)'}
      >
        {id}
      </text>
    </svg>
  );

  const interactiveCls = cn(
    'group relative inline-flex cursor-pointer items-center justify-center rounded-full transition-transform duration-200',
    state === 'dimmed' && 'opacity-25',
    className,
  );

  if (onClick) {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    };
    return (
      <span
        role="button"
        tabIndex={0}
        aria-label={ariaLabel ?? id}
        aria-disabled={state === 'dimmed'}
        onClick={onClick}
        onKeyDown={onKey}
        className={interactiveCls}
      >
        {node}
      </span>
    );
  }

  return (
    <span aria-label={ariaLabel} className={cn('inline-flex', state === 'dimmed' && 'opacity-25', className)}>
      {node}
    </span>
  );
}
