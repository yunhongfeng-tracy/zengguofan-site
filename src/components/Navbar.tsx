/**
 * Navbar — 全站导航（design.md §6.1）
 * 高 64px，sticky top-0 z-50（正常文档流）；滚动 >8px 后加 blur 与阴影。
 * 左：印章 + 站名；中（桌面）：课题/人生地图/章节导读/关于（当前路由 2px 朱砂下划线）；
 * 右：搜索（快捷键 /）、主题切换、移动端抽屉（自右滑入 280ms）。
 * 阅读页（专题/里程碑详情）顶部叠加 2px 朱砂阅读进度条。
 */
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Sun, Moon, Menu, X } from 'lucide-react';
import SealMark from '@/components/SealMark';
import SearchOverlay from '@/components/SearchOverlay';
import { ReadingProgressBar } from '@/components/ReadingProgress';
import { useTheme } from '@/hooks/useTheme';
import { getMilestone, getTopic } from '@/data';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/topics', label: '课题' },
  { to: '/map', label: '人生地图' },
  { to: '/chapters', label: '章节导读' },
  { to: '/about', label: '关于' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 8);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { resolvedTheme, toggle } = useTheme();
  const location = useLocation();
  const params = useParams();

  // 阅读页进度条：从路由解析内容 id
  const readContentId = (() => {
    const slug = params.slug;
    if (!slug) return null;
    if (location.pathname.startsWith('/topics/')) return getTopic(slug)?.id ?? null;
    if (location.pathname.startsWith('/milestones/')) return getMilestone(slug)?.id ?? null;
    return null;
  })();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 快捷键 / 唤起搜索
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 抽屉内导航点击后收起（无需监听路由）

  const themeButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label={resolvedTheme === 'dark' ? '切换到日间模式' : '切换到夜间模式'}
      className="inline-flex size-9 items-center justify-center rounded-tag text-ink-2 transition-colors duration-200 hover:text-ink"
    >
      {resolvedTheme === 'dark' ? (
        <Sun size={18} strokeWidth={1.5} aria-hidden />
      ) : (
        <Moon size={18} strokeWidth={1.5} aria-hidden />
      )}
    </button>
  );

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 h-16 border-b border-line bg-paper-2 transition-[box-shadow,background-color] duration-300',
          scrolled && 'shadow-lift backdrop-blur-[8px] bg-paper-2/90',
        )}
      >
        {readContentId && <ReadingProgressBar contentId={readContentId} />}
        <div className="mx-auto flex h-full w-full max-w-page items-center gap-6 px-4 md:px-8">
          {/* 左：站点标志 */}
          <Link to="/" className="flex items-center gap-2.5" aria-label="曾国藩读书录 · 首页">
            <SealMark size={24} />
            <span className="font-serif text-[18px] font-semibold tracking-[0.02em] text-ink">
              曾国藩读书录
            </span>
          </Link>

          {/* 中：桌面导航 */}
          <nav aria-label="主导航" className="mx-auto hidden items-center gap-8 md:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative py-1 font-sans text-[14px] tracking-[0.02em] transition-colors duration-200',
                    isActive ? 'text-ink' : 'text-ink-2 hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-cinnabar transition-transform duration-300 ease-enter',
                        isActive ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* 右：搜索 / 主题 / 汉堡 */}
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="搜索（快捷键 /）"
              className="inline-flex size-9 items-center justify-center rounded-tag text-ink-2 transition-colors duration-200 hover:text-ink"
            >
              <Search size={18} strokeWidth={1.5} aria-hidden />
            </button>
            <span className="hidden md:inline-flex">{themeButton}</span>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="打开菜单"
              aria-expanded={drawerOpen}
              className="inline-flex size-9 items-center justify-center rounded-tag text-ink-2 transition-colors duration-200 hover:text-ink md:hidden"
            >
              <Menu size={20} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* 移动端抽屉：自右滑入 280ms */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              aria-hidden
              className="fixed inset-0 z-[60] bg-ink/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="站点菜单"
              className="fixed inset-y-0 right-0 z-[70] flex w-[280px] flex-col bg-paper-2 shadow-lift md:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <div className="flex h-16 items-center justify-between border-b border-line px-5">
                <span className="font-serif text-[16px] font-semibold text-ink">曾国藩读书录</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="关闭菜单"
                  className="inline-flex size-9 items-center justify-center rounded-tag text-ink-2 hover:text-ink"
                >
                  <X size={20} strokeWidth={1.5} aria-hidden />
                </button>
              </div>
              <nav aria-label="移动端导航" className="flex flex-col px-5 py-4">
                {NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'border-b border-line py-3.5 font-sans text-[15px]',
                        isActive ? 'text-cinnabar' : 'text-ink',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto flex items-center justify-between border-t border-line px-5 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setSearchOpen(true);
                  }}
                  className="inline-flex items-center gap-2 font-sans text-[14px] text-ink-2"
                >
                  <Search size={16} strokeWidth={1.5} aria-hidden />
                  搜索
                </button>
                <span className="inline-flex items-center gap-2 font-sans text-[13px] text-ink-3">
                  夜间模式
                  {themeButton}
                </span>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
