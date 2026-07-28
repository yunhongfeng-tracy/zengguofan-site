/**
 * useLenis — 全局平滑滚动（design.md §1 / §5.2）
 *
 * - 全站一个 Lenis 实例，`lerp: 0.09`，与 GSAP ScrollTrigger 同步
 * - `prefers-reduced-motion: reduce` 时不启用（降级为原生滚动）
 * - 在 App 根部调用一次即可
 */
import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
}
