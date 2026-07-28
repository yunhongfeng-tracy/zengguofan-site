/**
 * DesktopTerrain — 桌面端横向人生地形图（map.md §2–§5，viewBox 1440×760）
 *
 * 上层·处境层：外部处境曲线（高峰金棕 / 低谷灰青分段着色 + 毛边 + 渐隐虚线尾巴）
 * 中层·节点层：11 个里程碑节点 + M06 中轴（竖虚线 / 印章点 / 竖排题字 / 中轴转折旗标）
 * 下层·状态层：三条语义状态带（外求→内省 / 刚硬→柔韧 / 建功→克制）
 * 背景：四卷淡色竖带 + 年代刻度 + 17 章金棕菱形锚点
 *
 * 本组件只使用 framer-motion（GSAP 隔离在 MobileMountain）。
 */
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { chapters, getMilestone, topicsOfMilestone } from '@/data';
import {
  BANDS, BAND1_NOTES, BAND3_NOTES, BAND_W, BAND_X0, BAND_X1,
  CHARACTER_CURVE, CHARACTER_ZIGZAG, CHAPTER_START_YEAR, DECADE_YEARS, DESKTOP_NODES,
  M06_X, M08_X, M10_HOOK, MINOR_YEARS, SX, TAIL_PATH, VOLUME_BANDS,
  buildTerrainFillPath, buildTerrainPath, yearToX,
} from './geometry';
import type { NodeVisualState } from './geometry';
import SvgMilestoneNode from './SvgMilestoneNode';

const EASE_FLOW: [number, number, number, number] = [0.65, 0.05, 0.36, 1];

interface DesktopTerrainProps {
  selectedId: string | null;
  stateOf: (id: string) => NodeVisualState;
  onSelect: (id: string) => void;
}

export default function DesktopTerrain({ selectedId, stateOf, onSelect }: DesktopTerrainProps) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [hoverId, setHoverId] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const inView = useInView(svgRef, { once: true, margin: '-12% 0px' });
  const show = reduced || inView;

  const mainPath = useMemo(buildTerrainPath, []);
  const fillPath = useMemo(buildTerrainFillPath, []);

  const hoverNode = hoverId ? DESKTOP_NODES.find((n) => n.id === hoverId) ?? null : null;
  const hoverMilestone = hoverId ? getMilestone(hoverId) : undefined;
  const hoverTopics = hoverId ? topicsOfMilestone(hoverId) : [];
  const selectedNode = selectedId ? DESKTOP_NODES.find((n) => n.id === selectedId) ?? null : null;

  const goChapter = (order: number) => navigate(`/chapters#ch-${order}`);

  return (
    <div className="relative w-full">
      <svg
        ref={svgRef}
        viewBox="0 0 1440 760"
        role="img"
        aria-labelledby="terrain-title terrain-desc"
        className="block h-auto w-full"
      >
        <title id="terrain-title">曾国藩人生地形图（1811–1872）</title>
        <desc id="terrain-desc">
          横向曲线表示曾国藩一生外部处境的起伏：金棕为高峰顺境，灰青为低谷反省期。
          十一个里程碑节点分布在曲线上，1858 年「大悔大悟」为朱砂中轴。
          下方三条状态带分别表示外求到内省、刚硬到柔韧、建功到克制的转变。
          曲线高低是外部处境，不等于人格高低。
        </desc>

        <defs>
          {/* 曲线描边分段渐变：高峰段金 / 低谷段青，M06 前后约 20px 过渡 */}
          <linearGradient id="dt-stroke" gradientUnits="userSpaceOnUse" x1={BAND_X0} y1="0" x2={BAND_X1} y2="0">
            <stop offset={SX(80)} stopColor="var(--teal)" />
            <stop offset={SX(327)} stopColor="var(--teal)" />
            <stop offset={SX(355)} stopColor="var(--gold)" />
            <stop offset={SX(438)} stopColor="var(--gold)" />
            <stop offset={SX(466)} stopColor="var(--teal)" />
            <stop offset={SX(676)} stopColor="var(--teal)" />
            <stop offset={SX(716)} stopColor="var(--gold)" />
            <stop offset={SX(822)} stopColor="var(--gold)" />
            <stop offset={SX(850)} stopColor="var(--teal)" />
            <stop offset={SX(1000)} stopColor="var(--teal)" />
          </linearGradient>
          {/* 曲线下填充：左金右青 */}
          <linearGradient id="dt-fill" gradientUnits="userSpaceOnUse" x1={BAND_X0} y1="0" x2={BAND_X1} y2="0">
            <stop offset={SX(80)} stopColor="rgba(168,126,63,.10)" />
            <stop offset={SX(1000)} stopColor="rgba(93,109,107,.10)" />
          </linearGradient>
          {/* 带一：冷灰外求 → 沉稳内省，M06 处 12px 加深台阶 */}
          <linearGradient id="dt-band1" gradientUnits="userSpaceOnUse" x1={BAND_X0} y1="0" x2={BAND_X1} y2="0">
            <stop offset={SX(80)} stopColor="rgba(93,109,107,.05)" />
            <stop offset={SX(560)} stopColor="rgba(93,109,107,.07)" />
            <stop offset={SX(628)} stopColor="rgba(85,73,58,.08)" />
            <stop offset={SX(630)} stopColor="rgba(85,73,58,.22)" />
            <stop offset={SX(642)} stopColor="rgba(85,73,58,.15)" />
            <stop offset={SX(1000)} stopColor="rgba(85,73,58,.14)" />
          </linearGradient>
          {/* 带三：金棕建功 → 灰青克制，渐变中心在 M08 而非 M06 */}
          <linearGradient id="dt-band3" gradientUnits="userSpaceOnUse" x1={BAND_X0} y1="0" x2={BAND_X1} y2="0">
            <stop offset={SX(80)} stopColor="rgba(168,126,63,.16)" />
            <stop offset={SX(731)} stopColor="rgba(168,126,63,.15)" />
            <stop offset={SX(831)} stopColor="rgba(93,109,107,.14)" />
            <stop offset={SX(1000)} stopColor="rgba(93,109,107,.14)" />
          </linearGradient>
          {/* M06 中轴底部渐隐 */}
          <linearGradient id="dt-axisfade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="82%" stopColor="#fff" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="dt-axismask">
            <rect x="0" y="0" width="1440" height="760" fill="url(#dt-axisfade)" />
          </mask>
          {/* 虚线尾巴渐隐 */}
          <linearGradient id="dt-tailfade" gradientUnits="userSpaceOnUse" x1={SX(928)} y1="0" x2={SX(1000)} y2="0">
            <stop offset={SX(928)} stopColor="#fff" />
            <stop offset={SX(1000)} stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="dt-tailmask">
            <rect x={SX(920)} y="0" width={1440 - SX(920)} height="760" fill="url(#dt-tailfade)" />
          </mask>
        </defs>

        {/* ---------- 背景：四卷淡色竖带 ---------- */}
        <g aria-hidden>
          {VOLUME_BANDS.map((v) => (
            <rect key={v.name} x={v.x0} y="60" width={v.x1 - v.x0} height="660"
              fill={v.color} opacity={v.opacity} />
          ))}
          {VOLUME_BANDS.slice(1).map((v) => (
            <line key={`d-${v.name}`} x1={v.x0} y1="60" x2={v.x0} y2="720"
              stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />
          ))}
          {VOLUME_BANDS.map((v) => (
            <text key={`t-${v.name}`} x={(v.x0 + v.x1) / 2} y="52" textAnchor="middle"
              fontSize="12.5" fontFamily="var(--font-sans)" fill="var(--ink-3)" letterSpacing="2">
              {v.name}
            </text>
          ))}
        </g>

        {/* ---------- 曲线下填充 + 地面线 ---------- */}
        <g aria-hidden>
          <path d={fillPath} fill="url(#dt-fill)" stroke="none" />
          <line x1={SX(72)} y1="360" x2={SX(1010)} y2="360" stroke="var(--line-strong)" strokeWidth="1"
            strokeDasharray="4 4" opacity="0.45" />
          <text x={SX(76)} y="350" fontSize="11" fontFamily="var(--font-sans)" fill="var(--ink-3)">
            外部处境基线
          </text>
        </g>

        {/* ---------- 年代刻度轴（y=378）+ 17 章菱形 ---------- */}
        <g>
          <line x1={SX(60)} y1="378" x2={SX(1010)} y2="378" stroke="var(--line-strong)" strokeWidth="1" />
          {DECADE_YEARS.map((yr) => (
            <g key={yr} aria-hidden>
              <line x1={yearToX(yr)} y1="378" x2={yearToX(yr)} y2="384" stroke="var(--line-strong)" strokeWidth="1" />
              <text x={yearToX(yr)} y="396" textAnchor="middle" fontSize="12" fontWeight="600"
                fontFamily="var(--font-serif)" fill="var(--ink-2)" className="tnum">
                {yr}
              </text>
            </g>
          ))}
          {MINOR_YEARS.map((yr) => (
            <line key={yr} x1={yearToX(yr)} y1="378" x2={yearToX(yr)} y2="381.5"
              stroke="var(--line-strong)" strokeWidth="1" aria-hidden />
          ))}
          <text x={yearToX(1811)} y="396" textAnchor="middle" fontSize="12" fontWeight="600"
            fontFamily="var(--font-serif)" fill="var(--ink-2)" className="tnum" aria-hidden>
            1811
          </text>
          {chapters.map((c) => {
            const cx = yearToX(CHAPTER_START_YEAR[c.order] ?? 1811);
            return (
              <g
                key={c.id}
                role="link"
                tabIndex={0}
                aria-label={`第${c.order}章 ${c.title}，前往章节导读`}
                className="cursor-pointer"
                style={{ outline: 'none' }}
                onClick={() => goChapter(c.order)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    goChapter(c.order);
                  }
                }}
              >
                <title>{`第${c.order}章 ${c.title}`}</title>
                <rect x={cx - 3} y="375" width="6" height="6" rx="0.5"
                  transform={`rotate(45 ${cx} 378)`}
                  fill="var(--gold-deep)" opacity="0.85" />
              </g>
            );
          })}
        </g>

        {/* ---------- M06 中轴 ---------- */}
        <g aria-hidden>
          <g mask="url(#dt-axismask)">
            <line x1={M06_X} y1="40" x2={M06_X} y2="720" stroke="var(--cinnabar)"
              strokeWidth="1.5" strokeDasharray="6 4" />
          </g>
          {/* 顶部印章点 */}
          <rect x={M06_X - 9} y="44" width="18" height="18" rx="2" fill="var(--cinnabar)" />
          <text x={M06_X} y="57" textAnchor="middle" fontSize="11" fontWeight="700"
            fontFamily="var(--font-serif)" fill="var(--paper)">
            悔
          </text>
          {/* 竖排题字 */}
          <text x={M06_X + 14} y="76" fontSize="15" fontWeight="700" fontFamily="var(--font-serif)"
            fill="var(--cinnabar)" letterSpacing="3" style={{ writingMode: 'vertical-rl' }}>
            大悔大悟 · 1858
          </text>
          {/* 「中轴转折」朱砂旗标（节点上方 24px） */}
          <rect x={M06_X - 34} y="200" width="68" height="20" rx="3" fill="var(--cinnabar)" />
          <text x={M06_X} y="214" textAnchor="middle" fontSize="12" fontFamily="var(--font-sans)"
            fill="var(--paper)" letterSpacing="1">
            中轴转折
          </text>
        </g>

        {/* ---------- 1872 渐隐虚线尾巴 ---------- */}
        <g aria-hidden mask="url(#dt-tailmask)">
          <path d={TAIL_PATH} fill="none" stroke="var(--teal)" strokeWidth="2"
            strokeDasharray="3 5" strokeLinecap="round" />
        </g>
        <text x={SX(998)} y="238" textAnchor="end" fontSize="11" fontFamily="var(--font-sans)"
          fill="var(--ink-3)" aria-hidden>
          1872 · 卒于两江总督任上
        </text>

        {/* ---------- 处境曲线本体 ---------- */}
        {show && !reduced ? (
          <motion.path
            d={mainPath} fill="none" stroke="url(#dt-stroke)" strokeWidth="2.5" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.3, ease: EASE_FLOW }}
          />
        ) : (
          <path d={mainPath} fill="none" stroke="url(#dt-stroke)" strokeWidth="2.5" strokeLinecap="round" />
        )}
        {/* 手绘毛边：偏移 0.6px 虚线叠加 */}
        <path d={mainPath} fill="none" stroke="var(--ink)" strokeWidth="1"
          strokeDasharray="1 3" opacity="0.15" transform="translate(0.6,0.6)" aria-hidden />

        {/* ---------- 三条状态带 ---------- */}
        <motion.g
          initial={reduced ? false : { opacity: 0 }}
          animate={show ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, delay: reduced ? 0 : 1.5 }}
          aria-hidden
        >
          {/* 带一：外求 → 内省 */}
          <rect x={BAND_X0} y={BANDS.b1.y} width={BAND_W} height={BANDS.b1.h} fill="url(#dt-band1)" />
          {BAND1_NOTES.map(([nx, label]) => (
            <g key={label}>
              <line x1={nx} y1={BANDS.b1.y - 6} x2={nx} y2={BANDS.b1.y + 6} stroke="var(--line-strong)" strokeWidth="1" />
              <text x={nx} y={BANDS.b1.y - 10} textAnchor="middle" fontSize="11"
                fontFamily="var(--font-sans)" fill="var(--ink-2)">
                {label}
              </text>
            </g>
          ))}
          <text x={M06_X + 13} y={BANDS.b1.mid + 4} fontSize="10" fontFamily="var(--font-sans)" fill="var(--cinnabar)">
            此处调转
          </text>

          {/* 带二：刚硬 → 柔韧（性格线） */}
          <rect x={BAND_X0} y={BANDS.b2.y} width={BAND_W} height={BANDS.b2.h} fill="rgba(85,73,58,.03)" />
          <path d={CHARACTER_ZIGZAG} fill="none" stroke="var(--ink)" strokeWidth="2" opacity="0.7"
            strokeLinejoin="miter" />
          <path d={CHARACTER_CURVE} fill="none" stroke="var(--ink)" strokeWidth="2" opacity="0.7"
            strokeLinecap="round" />
          <text x={M10_HOOK.x} y={M10_HOOK.labelY} textAnchor="middle" fontSize="10.5"
            fontFamily="var(--font-sans)" fill="var(--ink-3)">
            {M10_HOOK.label}
          </text>

          {/* 带三：建功 → 克制 */}
          <rect x={BAND_X0} y={BANDS.b3.y} width={BAND_W} height={BANDS.b3.h} fill="url(#dt-band3)" />
          {BAND3_NOTES.map(([nx, label]) => (
            <g key={label}>
              <line x1={nx} y1={BANDS.b3.y - 6} x2={nx} y2={BANDS.b3.y + 6} stroke="var(--line-strong)" strokeWidth="1" />
              <text x={nx} y={BANDS.b3.y - 10} textAnchor="middle" fontSize="11"
                fontFamily="var(--font-sans)" fill="var(--ink-2)">
                {label}
              </text>
            </g>
          ))}

          {/* 带名（竖排）+ 两端语义词 + 交点菱形 */}
          {([BANDS.b1, BANDS.b2, BANDS.b3] as const).map((b) => (
            <g key={b.name}>
              <text x="40" y={b.mid} textAnchor="middle" fontSize="15" fontWeight="600"
                fontFamily="var(--font-serif)" fill="var(--ink-2)" letterSpacing="4"
                style={{ writingMode: 'vertical-rl' }}>
                {b.name}
              </text>
              <text x={BAND_X0 + 10} y={b.y + 18} fontSize="12.5" fontFamily="var(--font-sans)" fill="var(--ink-3)">
                {b.left}
              </text>
              <text x={BAND_X1 - 10} y={b.y + 18} textAnchor="end" fontSize="12.5"
                fontFamily="var(--font-sans)" fill="var(--ink-3)">
                {b.right}
              </text>
              {/* M06 朱砂菱形：三条带都在此处调转方向 */}
              <rect x={M06_X - 3} y={b.mid - 3} width="6" height="6"
                transform={`rotate(45 ${M06_X} ${b.mid})`} fill="var(--cinnabar)" />
            </g>
          ))}
          {/* M08 金棕菱形：克制是被实践出来的第二次转折 */}
          <rect x={M08_X - 3} y={BANDS.b3.mid - 3} width="6" height="6"
            transform={`rotate(45 ${M08_X} ${BANDS.b3.mid})`} fill="var(--gold-deep)" />
        </motion.g>

        {/* 选中节点 → 状态带行同步高亮 */}
        {selectedNode && (
          <line x1={selectedNode.x} y1="400" x2={selectedNode.x} y2="664"
            stroke="var(--cinnabar)" strokeWidth="1" strokeDasharray="2 4" opacity="0.3" aria-hidden />
        )}

        {/* ---------- 11 个里程碑节点 ---------- */}
        {DESKTOP_NODES.map((n, i) => {
          const m = getMilestone(n.id);
          if (!m) return null;
          return (
            <SvgMilestoneNode
              key={n.id}
              id={n.id}
              x={n.x}
              y={n.y}
              r={n.id === 'M06' ? 20 : n.isKey ? 16 : 14}
              state={stateOf(n.id)}
              isKey={n.isKey}
              years={n.years}
              title={m.title}
              labelAbove={n.y > 220 && n.id !== 'M06' && n.id !== 'M11'}
              onActivate={onSelect}
              onHover={setHoverId}
              entranceDelay={show && !reduced ? 1.0 + i * 0.09 : -1}
            />
          );
        })}

        {/* M06 入场脉冲一次（scale 1→1.06→1，600ms，不循环） */}
        {show && !reduced && (
          <motion.circle
            cx={M06_X} cy="256" r="20" fill="none" stroke="var(--cinnabar)" strokeWidth="2"
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 1.06, 1], opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.6, delay: 2.2, times: [0, 0.5, 1] }}
            style={{ transformOrigin: `${M06_X}px 256px` }}
            aria-hidden
          />
        )}
      </svg>

      {/* ---------- 悬停/聚焦 tooltip（HTML 浮层） ---------- */}
      {hoverNode && hoverMilestone && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 w-[248px] rounded-card border border-line bg-paper-2 p-3.5 shadow-lift-hover"
          style={{
            left: `${(hoverNode.x / 1440) * 100}%`,
            top: `${((hoverNode.y > 200 ? hoverNode.y - 34 : hoverNode.y + 34) / 760) * 100}%`,
            transform: hoverNode.y > 200 ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
          }}
        >
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <span className="font-serif text-[15px] font-semibold text-ink">
              {hoverNode.id} {hoverMilestone.title}
            </span>
            <span className="tnum font-sans text-[11px] text-ink-3">{hoverNode.years}</span>
          </div>
          <div className="mb-1.5 flex flex-wrap gap-1">
            {hoverMilestone.adjustmentKeywords.slice(0, 3).map((k) => (
              <span key={k} className="rounded-tag bg-paper-3 px-1.5 py-0.5 font-sans text-[10.5px] text-ink-2">
                {k}
              </span>
            ))}
          </div>
          <p className="line-clamp-2 text-[13px] leading-[1.7] text-ink-2">{hoverMilestone.summary}</p>
          {hoverTopics.length > 0 && (
            <p className="mt-1.5 truncate font-sans text-[11px] text-teal">
              关联：{hoverTopics.slice(0, 2).map((t) => t.title).join('；')}
              {hoverTopics.length > 2 ? ' 等' : ''}
            </p>
          )}
          <p className="mt-1 font-sans text-[11px] text-cinnabar">点击节点，查看这一处变化 →</p>
        </div>
      )}
    </div>
  );
}
