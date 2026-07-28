/**
 * MapPreviewSection — 首页 S3「从曾国藩的成长出发」（GSAP 专用组件，不混用 framer-motion）
 * 通栏深纸色对比段；桌面 ScrollTrigger 钉住 160vh，滚动驱动预览自 M01 平移至 M11，
 * 途经 M06 时中轴亮度短暂提升一次；reduced-motion / 移动端不钉住，改为自由横向滚动 + 箭头按钮。
 */
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import TerrainCurve from '@/components/home/TerrainCurve';

gsap.registerPlugin(ScrollTrigger);

/** 手绘墨线分隔（ink-wash-line.svg 内联版，随主题 token 变色） */
function InkLine({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 1200 24"
      aria-hidden
      className="mx-auto w-full max-w-page"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M2 12 C180 9.4 420 7.4 640 8 C850 8.6 1080 10.2 1198 11.8 C1080 13.5 850 15.3 640 16 C420 16.6 180 14.6 2 12 Z"
        fill="var(--ink)"
        opacity="0.35"
      />
    </svg>
  );
}

export default function MapPreviewSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // 桌面 + 非减少动效：钉住 160vh，滚动驱动平移
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const strip = stripRef.current!;
      const viewport = viewportRef.current!;
      const max = Math.max(0, strip.scrollWidth - viewport.clientWidth);

      // 段标题入场（20% 视口触发）
      gsap.fromTo(
        headRef.current,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'power2.out',
          scrollTrigger: { trigger: headRef.current, start: 'top 80%', once: true },
        },
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=160%',
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(strip, { x: 0 }, { x: () => -Math.max(0, strip.scrollWidth - viewport.clientWidth), ease: 'none' }, 0);
      // 途经 M06（时间轴约 55% 处）中轴亮度短暂提升一次
      tl.fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.85, duration: 0.06, ease: 'none' }, 0.52);
      tl.to(flashRef.current, { opacity: 0, duration: 0.1, ease: 'none' }, 0.6);
      void max;
    });

    // 移动端 / reduced-motion：仅段标题直接呈现，自由滚动（无动画）
    mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
      gsap.set(headRef.current, { y: 0, opacity: 1 });
    });

    return () => mm.revert();
  }, []);

  const scrollBy = (dx: number) => {
    viewportRef.current?.scrollBy({ left: dx, behavior: 'smooth' });
  };

  return (
    <section
      id="s3"
      ref={sectionRef}
      aria-label="人生地形图预览"
      className="overflow-hidden py-6"
      style={{ background: 'color-mix(in srgb, var(--paper-3) 96%, var(--ink))' }}
    >
      <InkLine />
      <div className="mx-auto w-full max-w-page px-4 pb-16 pt-16 md:px-8 md:pt-20">
        <div ref={headRef} className="mb-10 text-center">
          <h2 className="mb-3 font-serif text-[24px] font-semibold leading-[1.4] text-ink md:text-[28px]">
            一生，可以画成一条不平的线
          </h2>
          <p className="text-[15px] leading-[1.85] text-ink-2">
            1811–1872，六十一年。高低是处境，转折才是成长。
          </p>
        </div>

        <div className="relative">
          {/* 预览视口：桌面 380px 高；移动自由横滚 */}
          <div
            ref={viewportRef}
            className="relative h-[380px] overflow-x-auto overflow-y-hidden lg:overflow-x-hidden"
          >
            <div ref={stripRef} className="relative h-full w-[1440px] max-w-none will-change-transform">
              <TerrainCurve variant="full" interactive className="!h-full !w-[1440px]" />
              {/* M06 亮度脉冲覆盖层（GSAP 驱动） */}
              <div
                ref={flashRef}
                aria-hidden
                className="pointer-events-none absolute top-0 h-full w-[3px] bg-cinnabar opacity-0"
                style={{ left: `${(635 / 1000) * 1440 - 1}px` }}
              />
            </div>
          </div>

          {/* 左右箭头（自由滚动模式） */}
          <div className="mt-4 flex items-center justify-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => scrollBy(-320)}
              aria-label="向左平移地形图"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line-strong text-ink-2 transition-colors hover:border-cinnabar hover:text-cinnabar"
            >
              <ChevronLeft size={18} strokeWidth={1.5} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(320)}
              aria-label="向右平移地形图"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line-strong text-ink-2 transition-colors hover:border-cinnabar hover:text-cinnabar"
            >
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/map"
            className="inline-flex h-12 items-center gap-2 rounded-card bg-cinnabar px-6 font-sans text-[15px] font-medium text-paper transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-cinnabar-hi"
          >
            进入完整人生地形图
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
      </div>
      <InkLine flip />
    </section>
  );
}
