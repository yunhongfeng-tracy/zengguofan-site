/**
 * MiniTimeline — §4 触发事件时间轴小图（milestone-detail.md §4）
 * 一条 1px --line-strong 横轴 + 三个刻度：事前 — 事件 — 事后（事件刻度为朱砂点）。
 */
export default function MiniTimeline() {
  const ticks = [
    { label: '事前', pos: '0%', event: false },
    { label: '事件', pos: '50%', event: true },
    { label: '事后', pos: '100%', event: false },
  ];
  return (
    <div aria-hidden className="relative mb-8 mt-2 h-10">
      <div className="absolute inset-x-0 top-3 h-px bg-line-strong" />
      {ticks.map((t) => (
        <div
          key={t.label}
          className="absolute top-3 flex -translate-x-1/2 flex-col items-center"
          style={{ left: t.pos }}
        >
          {t.event ? (
            <span className="block size-2.5 rounded-full bg-cinnabar ring-4 ring-cinnabar/15" />
          ) : (
            <span className="block h-2.5 w-px bg-line-strong" />
          )}
          <span className="mt-2 font-sans text-[12.5px] tracking-[0.06em] text-ink-3">
            {t.label}
          </span>
        </div>
      ))}
    </div>
  );
}
