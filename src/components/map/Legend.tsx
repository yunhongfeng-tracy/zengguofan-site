/**
 * Legend — 图例浮层（map.md §5.4）
 * 默认收起为「图例」按钮；展开 300px 浮层（--paper-2 + 阴影）。
 * 免责声明「曲线高低＝外部处境，不等于人格高低……」在图例内常驻（朱砂小字）。
 * Esc / 点击外部关闭。
 */
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface LegendProps {
  open: boolean;
  onClose: () => void;
}

export default function Legend({ open, onClose }: LegendProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('[data-legend-toggle]')) return; // 开关按钮自身处理开合
      if (ref.current && !ref.current.contains(el)) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="图例"
      className="absolute right-0 top-full z-30 mt-2 w-[300px] rounded-card border border-line bg-paper-2 p-5 shadow-lift-hover"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-serif text-[15px] font-semibold text-ink">图例</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="收起图例"
          className="rounded-tag p-1 text-ink-3 transition-colors hover:text-cinnabar"
        >
          <X size={15} strokeWidth={1.5} />
        </button>
      </div>

      <dl className="space-y-3 font-sans text-[12.5px] leading-[1.7] text-ink-2">
        <div>
          <dt className="mb-1 font-medium text-ink">处境曲线</dt>
          <dd className="flex flex-col gap-1">
            <span className="flex items-center gap-2">
              <i className="inline-block h-0.5 w-6 rounded-full" style={{ background: 'var(--gold)' }} aria-hidden />
              金棕 ＝ 高峰 / 顺境
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-0.5 w-6 rounded-full" style={{ background: 'var(--teal)' }} aria-hidden />
              灰青 ＝ 低谷 / 反省期
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-0.5 w-6" style={{ backgroundImage: 'linear-gradient(90deg, var(--teal) 45%, transparent 45%)', backgroundSize: '6px 2px' }} aria-hidden />
              虚线尾巴 ＝ 1872 卒于任上，事未竟
            </span>
          </dd>
        </div>
        <div>
          <dt className="mb-1 font-medium text-ink">节点</dt>
          <dd className="flex flex-col gap-1">
            <span className="flex items-center gap-2">
              <i className="inline-block size-3 rounded-full border-[1.5px]" style={{ borderColor: 'var(--ink)' }} aria-hidden />
              描边 ＝ 里程碑
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block size-3 rounded-full" style={{ background: 'var(--cinnabar)' }} aria-hidden />
              朱砂实心 ＝ 当前选中
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block size-3 rounded-full border-[1.5px]" style={{ borderColor: 'var(--gold)' }} aria-hidden />
              金棕描边带勾 ＝ 已读
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block size-3 rounded-full border-[1.5px]" style={{ borderColor: 'var(--cinnabar)', boxShadow: '0 0 0 2px var(--paper-2), 0 0 0 3px var(--gold)' }} aria-hidden />
              双层圈 ＝ 大悔大悟中轴
            </span>
          </dd>
        </div>
        <div>
          <dt className="mb-1 font-medium text-ink">三条状态带</dt>
          <dd>读区间与方向，不读数值：外求→内省、刚硬→柔韧、建功→克制。朱砂菱形 ＝ 悔悟调转点，金棕菱形 ＝ 自抑转折点。</dd>
        </div>
      </dl>

      <p className="mt-4 border-l-[3px] border-cinnabar pl-3 font-sans text-[12px] leading-[1.7] text-cinnabar">
        曲线高低＝外部处境，不等于人格高低；外部成功不等于内在成熟。
      </p>
    </div>
  );
}
