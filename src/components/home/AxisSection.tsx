/**
 * AxisSection — 首页 S4 中轴叙事「大悔大悟」（GSAP 专用组件，不混用 framer-motion）
 * ScrollTrigger start "top 65%"：中轴线自 0 高度描绘（800ms）→ 印章 scale .8→1（500ms）
 * → 「大悔大悟」逐字上浮（stagger 150ms）→ 三段文字 stagger 200ms。
 * 朱砂是本段唯一强调色；reduced-motion 时全部直接呈现。
 */
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SealMark from '@/components/SealMark';

gsap.registerPlugin(ScrollTrigger);

const PARAS = [
  '外部处境跌到谷底：被解除兵权，前途不明。',
  '他在极端痛苦中重读老庄，第一次系统地反省自己的刚硬与急切。',
  '此后他变了——但不是变成了完人。晚年他仍会判断失误，仍要吞下代价。',
];

export default function AxisSection() {
  const rootRef = useRef<HTMLDivElement>(null);
  const axisRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const charsRef = useRef<HTMLHeadingElement>(null);
  const parasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const chars = charsRef.current?.querySelectorAll('[data-char]') ?? [];
      const paras = parasRef.current?.querySelectorAll('[data-para]') ?? [];

      gsap.set(axisRef.current, { scaleY: 0, transformOrigin: 'top center' });
      gsap.set(sealRef.current, { scale: 0.8, opacity: 0 });
      gsap.set(chars, { y: 24, opacity: 0 });
      gsap.set(paras, { y: 16, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: rootRef.current, start: 'top 65%', once: true },
      });
      tl.to(axisRef.current, { scaleY: 1, duration: 0.8, ease: 'power2.inOut' });
      tl.to(sealRef.current, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, '-=0.15');
      tl.to(chars, { y: 0, opacity: 1, duration: 0.6, stagger: 0.15, ease: 'power2.out' }, '-=0.1');
      tl.to(paras, { y: 0, opacity: 1, duration: 0.5, stagger: 0.2, ease: 'power2.out' }, '-=0.2');
    });

    return () => mm.revert();
  }, []);

  return (
    <section aria-label="大悔大悟" className="bg-paper py-24 md:py-32">
      <div ref={rootRef} className="mx-auto w-full max-w-[640px] px-6 text-center">
        {/* 中轴线自上方"流"入段内（axis-mark.svg 内联版） */}
        <div ref={axisRef} aria-hidden className="mx-auto mb-6 h-[120px] w-10">
          <svg viewBox="0 0 40 120" className="h-full w-full">
            <rect x="11" y="2" width="18" height="18" rx="2" fill="var(--cinnabar)" />
            <line x1="20" y1="26" x2="20" y2="118" stroke="var(--cinnabar)" strokeWidth="1.5" strokeDasharray="6 4" />
          </svg>
        </div>

        <div ref={sealRef} className="mb-6 flex justify-center">
          <SealMark size={64} />
        </div>

        <h2
          ref={charsRef}
          className="mb-4 font-serif text-[34px] font-bold leading-[1.3] tracking-[0.02em] text-cinnabar md:text-[40px]"
        >
          {['大', '悔', '大', '悟'].map((c, i) => (
            <span key={i} data-char className="inline-block">
              {c}
            </span>
          ))}
        </h2>

        <p className="mb-10 font-sans text-[13px] tracking-[0.1em] text-ink-3">1858 · 47 岁 · 乡居守孝</p>

        <div ref={parasRef} className="space-y-8 text-left">
          {PARAS.map((p, i) => (
            <p key={i} data-para className="text-[17px] leading-[1.85] text-ink">
              {p}
            </p>
          ))}
          <p data-para className="pt-2 text-center">
            <Link
              to="/milestones/great-remorse-and-awakening"
              className="link-grow font-sans text-[15px] font-medium text-cinnabar"
            >
              读 M06 完整转折 →
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
