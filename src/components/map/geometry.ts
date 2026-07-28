/**
 * geometry.ts — 人生地形图几何与语义数据（map.md §2–§6）
 *
 * 桌面：viewBox 1440×760。map.md §3.1 锚点表的原始 x 区间是 80–1000
 * （与首页 components/home/TerrainCurve.tsx 一致），而 §2 要求时间轴铺满
 * 80–1360。这里对原始 x 做等比拉伸 SX（相对间距与局部节奏不变），
 * 使曲线、刻度、状态带铺满 1440 画布。
 * 年代刻度用分段线性 year→x 映射：多事之秋 1 年 ≈ 21px（拉伸前），
 * 平淡年月（1811–1838、1843–1851）按 §3.1 锚点自然压缩。
 *
 * 移动：viewBox 390×2600，纵向山路坐标独立定义（map.md §6，
 * 纵轴按全局 design.md §5.1「移动时间=自上而下」翻转）。
 */

/* ---------------- 桌面：类型 ---------------- */

export type MilestoneKind = 'peak' | 'valley' | 'turn';
export type NodeVisualState = 'default' | 'selected' | 'linked' | 'visited' | 'dimmed';

export interface DesktopNode {
  id: string;
  x: number;
  y: number;
  alt: number;
  years: string;
  kinds: MilestoneKind[];
  isKey: boolean; // M02/M04/M06/M08/M10 重点里程碑
}

/* ---------------- 桌面：x 拉伸（80–1000 → 80–1360） ---------------- */
const K = 1280 / 920;
/** 原始 §3.1 x 坐标 → 1440 画布 x 坐标 */
export const SX = (x: number): number => Math.round((80 + (x - 80) * K) * 10) / 10;

/** 路径字符串 x 坐标拉伸（仅适用于 M/L/C + 绝对坐标对的简单路径） */
function scalePathX(d: string): string {
  return d.replace(/([MLC])([^MLC]*)/g, (_m, cmd: string, nums: string) => {
    const parts = nums.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const segs: string[] = [];
    for (let i = 0; i + 1 < parts.length; i += 2) {
      segs.push(`${SX(parts[i])} ${parts[i + 1]}`);
    }
    return `${cmd} ${segs.join(', ')}`;
  });
}

/* ---------------- 桌面：处境曲线锚点 ---------------- */
/** [x, y, alt]；y = 360 − alt×28 − 20（map.md §3.1 公式），x 已拉伸 */
export const CURVE_ANCHORS: [number, number, number][] = (
  [
    [80, 256, 3], // 1811 出生，漫长低位起点
    [200, 256, 3], // 七次应试的低位平台
    [285, 186, 5.5], // 1838 中进士，入仕小峰
    [348, 172, 6], // M02 立志自新
    [390, 158, 6.5], // M03 日课有恒
    [450, 170, 6.1], // 高位平台缓行
    [509, 242, 3.5], // M04 刚直碰壁（快速下跌）
    [551, 214, 4.5], // M05 绝境成军（谷中微升）
    [635, 256, 3], // M06 大悔大悟（谷底）
    [676, 206, 5.1], // 1861 祁门困局：上升中的小回落
    [718, 144, 7], // M07 稳扎稳打
    [760, 116, 8], // 1864 克金陵，全程最高峰
    [781, 137, 7.2], // M08 功成自抑（主动下行）
    [823, 158, 6.5], // M09 开眼传承（平台）
    [886, 228, 4], // M10 声名崩塌（陡降）
    [907, 242, 3.5], // M11 接受局限
    [928, 244, 3.4], // 1872 实线终点
  ] as [number, number, number][]
).map(([x, y, a]) => [SX(x), y, a]);

/** 实线终点之后：渐隐虚线延伸至尾部，任务未完成感 */
export const TAIL_PATH = scalePathX('M 928 244 C 952 246, 978 249, 1000 252');

/** 平滑贝塞尔：控制点水平偏移默认 40%；M04→M06 下跌段更锐利（18%），M09→M10 陡降 20% */
const STEEP_FROM_X = [509, 551].map(SX); // 段起点 x：M04→M05、M05→M06
const DROP_FROM_X = [823].map(SX); // M09→M10 陡降
export function buildTerrainPath(): string {
  const pts = CURVE_ANCHORS;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const k = STEEP_FROM_X.includes(x0) ? 0.18 : DROP_FROM_X.includes(x0) ? 0.2 : 0.4;
    const dx = (x1 - x0) * k;
    d += ` C ${x0 + dx} ${y0}, ${x1 - dx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

/** 曲线下填充区域（到 y=360 基线） */
export function buildTerrainFillPath(): string {
  return `${buildTerrainPath()} L ${SX(928)} 360 L ${SX(80)} 360 Z`;
}

/* ---------------- 桌面：11 个里程碑节点 ---------------- */
export const DESKTOP_NODES: DesktopNode[] = (
  [
    { id: 'M01', x: 165, y: 256, alt: 3, years: '1811–1838', kinds: ['valley'], isKey: false },
    { id: 'M02', x: 348, y: 172, alt: 6, years: '1841', kinds: ['peak', 'turn'], isKey: true },
    { id: 'M03', x: 390, y: 158, alt: 6.5, years: '1843', kinds: ['peak'], isKey: false },
    { id: 'M04', x: 509, y: 242, alt: 3.5, years: '1851–53', kinds: ['valley', 'turn'], isKey: true },
    { id: 'M05', x: 551, y: 214, alt: 4.5, years: '1854', kinds: ['valley', 'turn'], isKey: false },
    { id: 'M06', x: 635, y: 256, alt: 3, years: '1858', kinds: ['valley', 'turn'], isKey: true },
    { id: 'M07', x: 718, y: 144, alt: 7, years: '1860–64', kinds: ['peak'], isKey: false },
    { id: 'M08', x: 781, y: 137, alt: 7.2, years: '1864–66', kinds: ['peak', 'turn'], isKey: true },
    { id: 'M09', x: 823, y: 158, alt: 6.5, years: '1866–68', kinds: ['peak'], isKey: false },
    { id: 'M10', x: 886, y: 228, alt: 4, years: '1870', kinds: ['valley', 'turn'], isKey: true },
    { id: 'M11', x: 907, y: 242, alt: 3.5, years: '1870–72', kinds: ['valley'], isKey: false },
  ] as DesktopNode[]
).map((n) => ({ ...n, x: SX(n.x) }));

export const M06_X = SX(635);
export const M08_X = SX(781);

/* ---------------- 桌面：分段线性 year → x ---------------- */
/** 控制点 [year, x]，与 §3.1 锚点完全对齐（x 已拉伸） */
const YEAR_X: [number, number][] = (
  [
    [1811, 80], [1838, 285], [1841, 348], [1843, 390], [1851, 488], [1853, 530],
    [1854, 551], [1858, 635], [1860, 677], [1864, 760], [1866, 802], [1868, 844],
    [1870, 886], [1872, 928],
  ] as [number, number][]
).map(([y, x]) => [y, SX(x)]);

export function yearToX(year: number): number {
  if (year <= YEAR_X[0][0]) return YEAR_X[0][1];
  for (let i = 1; i < YEAR_X.length; i++) {
    const [y1, x1] = YEAR_X[i];
    if (year <= y1) {
      const [y0, x0] = YEAR_X[i - 1];
      return x0 + ((year - y0) / (y1 - y0)) * (x1 - x0);
    }
  }
  return YEAR_X[YEAR_X.length - 1][1];
}

/* ---------------- 桌面：年代刻度 / 章节菱形 / 四卷背景 ---------------- */
export const DECADE_YEARS = [1820, 1830, 1840, 1850, 1860, 1870];
export const MINOR_YEARS: number[] = [];
for (let y = 1815; y <= 1870; y += 5) if (y % 10 !== 0) MINOR_YEARS.push(y);

/** 17 章起始年份（章-年对照，依原书编年） */
export const CHAPTER_START_YEAR: Record<number, number> = {
  1: 1811, 2: 1841, 3: 1843, 4: 1848, 5: 1853, 6: 1854, 7: 1855, 8: 1857, 9: 1860,
  10: 1861, 11: 1862, 12: 1864, 13: 1865, 14: 1867, 15: 1868, 16: 1870, 17: 1871,
};

export interface VolumeBand {
  name: string;
  x0: number;
  x1: number;
  color: string;
  opacity: number;
}
export const VOLUME_BANDS: VolumeBand[] = [
  { name: '第一卷 · 京官时代', x0: SX(80), x1: SX(509), color: 'var(--gold)', opacity: 0.04 },
  { name: '第二卷 · 湘军崛起', x0: SX(509), x1: SX(760), color: 'var(--teal)', opacity: 0.05 },
  { name: '第三卷 · 总督生涯', x0: SX(760), x1: SX(886), color: 'var(--gold)', opacity: 0.04 },
  { name: '第四卷 · 最后岁月', x0: SX(886), x1: SX(1000), color: 'var(--teal)', opacity: 0.05 },
];

/* ---------------- 桌面：三条状态带 ---------------- */
/** 状态带横区（拉伸后）：与曲线区对齐 */
export const BAND_X0 = SX(80);
export const BAND_X1 = SX(1000);
export const BAND_W = BAND_X1 - BAND_X0;

export const BANDS = {
  b1: { y: 400, h: 72, mid: 436, name: '外求 → 内省', left: '外求', right: '内省' },
  b2: { y: 496, h: 72, mid: 532, name: '刚硬 → 柔韧', left: '刚硬、急切', right: '柔韧、耐烦' },
  b3: { y: 592, h: 72, mid: 628, name: '建功 → 克制', left: '建功', right: '克制' },
} as const;

/** 带一关键标注：[x, text] */
export const BAND1_NOTES: [number, string][] = (
  [
    [165, '求功名'],
    [509, '求外界认可'],
    [668, '转向求诸己'],
    [907, '与己和解'],
  ] as [number, string][]
).map(([x, t]) => [SX(x), t]);
/** 带三关键标注 */
export const BAND3_NOTES: [number, string][] = (
  [
    [551, '练军'],
    [718, '建功之峰'],
    [781, '裁军自抑'],
    [845, '育人传承'],
  ] as [number, string][]
).map(([x, t]) => [SX(x), t]);

/**
 * 带二「性格线」：M01–M06 锐利折线（±14px），M06 折断后转缓曲线（±6px），
 * M10 处 4px 回折尖角（晚年仍有刚愎之时）。
 */
export const CHARACTER_ZIGZAG = scalePathX(
  'M 88 532 L 165 518 L 250 546 L 348 519 L 420 545 L 509 518 L 551 546 L 600 520 L 626 538',
);
export const CHARACTER_CURVE = scalePathX(
  'M 644 536 C 660 530, 668 528, 690 527 C 712 526, 730 537, 752 538 ' +
    'C 774 539, 790 528, 812 527 C 834 526, 850 536, 868 532 ' +
    'L 880 529 L 886 535 L 893 529 ' +
    'C 905 527, 918 533, 940 532',
);
export const M10_HOOK = { x: SX(886), labelY: 558, label: '晚年仍有刚愎之时' };

/* ---------------- 移动端：纵向人生山路 ---------------- */
export interface MobileNode {
  id: string;
  x: number;
  y: number;
  alt: number;
  years: string;
  kinds: MilestoneKind[];
  isKey: boolean;
}

/**
 * 山路锚点 [x, y, alt]：自顶部 1811（y=120）蜿蜒至底部 1872（y=2520）。
 * 注：map.md §6 原文为「底部 1811 → 顶部 1872」，但全局 design.md §5.1 规定
 * 移动端时间方向为「自上而下」，故纵轴翻转：向下滚动 = 沿人生前行（1811→1872）。
 * M06 仍在纵向约 55% 处（y=1440），左右偏移语义不变（左=低谷，右=高峰）。
 */
export const MOUNTAIN_ANCHORS: [number, number, number][] = [
  [90, 120, 3], // 1811 起点
  [95, 540, 3], // M01
  [190, 740, 5.5], // 1838 入仕小峰
  [210, 860, 6], // M02
  [235, 950, 6.5], // M03
  [100, 1170, 3.5], // M04
  [140, 1250, 4.5], // M05
  [60, 1440, 3], // M06 全图最左（谷底）· 纵向约 55%
  [95, 1550, 5], // 祁门小回落
  [300, 1760, 8], // M07 最右（最高峰）
  [235, 1860, 7], // M08
  [235, 1940, 6.5], // M09
  [115, 2160, 4], // M10
  [95, 2260, 3.5], // M11
  [85, 2440, 3.4], // 1872
];

export const MOUNTAIN_TAIL = 'M 85 2440 C 80 2470, 74 2498, 68 2520';
/** 收尾山口：两笔收拢的山线 */
export const MOUNTAIN_PASS = 'M 14 2504 L 64 2548 M 122 2548 L 72 2516';

export function buildMountainPath(): string {
  const pts = MOUNTAIN_ANCHORS;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const dy = (y1 - y0) * 0.42;
    d += ` C ${x0} ${y0 + dy}, ${x1} ${y1 - dy}, ${x1} ${y1}`;
  }
  return d;
}

export const MOBILE_NODES: MobileNode[] = [
  { id: 'M01', x: 95, y: 540, alt: 3, years: '1811–1838', kinds: ['valley'], isKey: false },
  { id: 'M02', x: 210, y: 860, alt: 6, years: '1841', kinds: ['peak', 'turn'], isKey: true },
  { id: 'M03', x: 235, y: 950, alt: 6.5, years: '1843', kinds: ['peak'], isKey: false },
  { id: 'M04', x: 100, y: 1170, alt: 3.5, years: '1851–53', kinds: ['valley', 'turn'], isKey: true },
  { id: 'M05', x: 140, y: 1250, alt: 4.5, years: '1854', kinds: ['valley', 'turn'], isKey: false },
  { id: 'M06', x: 60, y: 1440, alt: 3, years: '1858', kinds: ['valley', 'turn'], isKey: true },
  { id: 'M07', x: 300, y: 1760, alt: 8, years: '1860–64', kinds: ['peak'], isKey: false },
  { id: 'M08', x: 235, y: 1860, alt: 7, years: '1864–66', kinds: ['peak', 'turn'], isKey: true },
  { id: 'M09', x: 235, y: 1940, alt: 6.5, years: '1866–68', kinds: ['peak'], isKey: false },
  { id: 'M10', x: 115, y: 2160, alt: 4, years: '1870', kinds: ['valley', 'turn'], isKey: true },
  { id: 'M11', x: 95, y: 2260, alt: 3.5, years: '1870–72', kinds: ['valley'], isKey: false },
];

export const M06_MOBILE_Y = 1440;

/** 移动端三张状态卡（色带的移动端转化，map.md §6.1） */
export interface MobileStateCard {
  y: number;
  side: 'left' | 'right';
  border: string;
  title: string;
  text: string;
}
export const MOBILE_STATE_CARDS: MobileStateCard[] = [
  {
    y: 1310, side: 'right', border: 'var(--teal)',
    title: '外求 → 内省',
    text: '这一阶段，他向外求认可；1858 年的谷底之后，转向求诸己。',
  },
  {
    y: 1630, side: 'left', border: 'var(--ink-2)',
    title: '刚硬 → 柔韧',
    text: '锐利的折线在这里折断：此后的他，学会以柔成事、耐烦处事。',
  },
  {
    y: 1910, side: 'right', border: 'var(--gold)',
    title: '建功 → 克制',
    text: '建功之峰后，他主动裁军自抑——克制晚于悔悟，是被实践出来的。',
  },
];

/** 移动端当前定位提示的分段（自顶部向下，按 y 区间 → 阶段文案） */
export const MOBILE_STAGES: { yMax: number; label: string }[] = [
  { yMax: 540, label: '湘乡岁月 · 1811–1838' },
  { yMax: 950, label: '京官时代 · 1841 前后' },
  { yMax: 1440, label: '湘军崛起 · 1853 前后' },
  { yMax: 1560, label: '大悔大悟 · 1858' },
  { yMax: 1940, label: '建功之巅 · 1860–64' },
  { yMax: 2160, label: '总督生涯 · 1866 前后' },
  { yMax: 2600, label: '最后岁月 · 1870–1872' },
];

/* ---------------- 移动端：山体轮廓（种子随机，稳定渲染） ---------------- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 一层远山轮廓：x −20…410 的折线，向下填充 240px。
 * amp 随人生阶段变化：M01–M06 低缓，M07–M09 高耸，
 * M10–M11 收低稀疏；M06 上下各 80px 留空（山坳，全程最安静的一段）。
 */
export function ridgePath(seed: number, yBase: number, amp: number): string {
  const rand = mulberry32(seed);
  const step = 26;
  let d = `M -20 ${yBase + 240} L -20 ${Math.round(yBase - rand() * amp)}`;
  for (let x = 0; x <= 410; x += step) {
    d += ` L ${x} ${Math.round(yBase - rand() * amp)}`;
  }
  d += ` L 410 ${yBase + 240} Z`;
  return d;
}

export interface Ridge {
  d: string;
  color: string;
  opacity: number;
}

export function buildRidges(): Ridge[] {
  const ridges: Ridge[] = [];
  let seed = 7;
  const zones: { ys: number[]; amp: number; sparse?: boolean }[] = [
    // M01–M06 段（上部）：低缓
    { ys: [200, 330, 460, 590, 710, 830, 950, 1070, 1190, 1310], amp: 44 },
    // M06 山坳留白：1360–1520 不画
    // M07–M09 段：高耸
    { ys: [1560, 1680, 1800, 1900], amp: 120 },
    // M10–M11 段（下部）：收低、稀疏
    { ys: [2020, 2140, 2320], amp: 48, sparse: true },
  ];
  for (const z of zones) {
    z.ys.forEach((yBase, i) => {
      if (z.sparse && i % 2 === 1) return;
      const amp = z.amp * (0.75 + (((seed * 37 + i * 13) % 40) / 100));
      ridges.push({
        d: ridgePath(seed * 101 + i * 17 + Math.round(yBase), yBase, amp),
        color: (seed + i) % 2 === 0 ? 'var(--teal)' : 'var(--gold)',
        opacity: 0.08 + ((seed + i) % 3) * 0.03,
      });
      seed += 1;
    });
  }
  return ridges;
}
