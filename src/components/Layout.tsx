/**
 * Layout — 全站布局壳（嵌套路由模式：内部渲染 outlet，App.tsx 必须使用嵌套 <Route>）
 * Navbar 为 sticky 正常文档流，页面不需要预留导航高度偏移。
 * 页面转场（design.md §5.2）：旧页 opacity→0（180ms），新页 opacity 0→1, y 8→0（280ms）。
 */
import { useEffect } from 'react';
import { useOutlet, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ToastViewport from '@/components/Toast';

export default function Layout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();

  // 路由切换回到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <ToastViewport />
    </div>
  );
}
