/**
 * ToastViewport — 全局轻提示视口（design.md §6.7）
 * 底部居中，墨底暖白字，240ms 上浮入场，2.4s 自动消失。
 * 已在 Layout 挂载一次；任意处通过 import { toast } from '@/lib/toast' 触发。
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TOAST_EVENT } from '@/lib/toast';

let seq = 0;

export default function ToastViewport() {
  const [items, setItems] = useState<{ id: number; message: string }[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      const id = ++seq;
      setItems((cur) => [...cur.slice(-2), { id, message }]);
      window.setTimeout(() => {
        setItems((cur) => cur.filter((t) => t.id !== id));
      }, 2400);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-8 left-1/2 z-[90] flex -translate-x-1/2 flex-col items-center gap-2"
    >
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
            className="rounded-card bg-ink px-5 py-2.5 font-sans text-[13px] tracking-[0.02em] text-paper shadow-lift"
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
