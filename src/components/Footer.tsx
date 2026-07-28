/**
 * Footer — 全站页脚（design.md §6.2）
 * paper-2 底，三段式：站点命题引文 → 导航列 + 来源信息 → 内容边界声明。
 * 无入场动画（页脚保持安静）。
 */
import { Link } from 'react-router';
import SealMark from '@/components/SealMark';
import { BOOK_INFO } from '@/data';

const NAV = [
  { to: '/topics', label: '课题' },
  { to: '/map', label: '人生地图' },
  { to: '/chapters', label: '章节导读' },
  { to: '/about', label: '关于' },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-paper-2">
      <div className="mx-auto w-full max-w-page px-4 py-16 md:px-8">
        {/* 1. 站点命题引文 */}
        <p className="mx-auto mb-12 max-w-[640px] text-center font-serif text-[17px] leading-[1.85] text-ink">
          「我们很难直接改变环境和他人，但可以通过认识自己，逐步调整自己的应对方式。」
        </p>

        {/* 2. 导航列 + 来源信息 */}
        <div className="mb-10 flex flex-col items-center gap-6 border-t border-line pt-10">
          <nav aria-label="页脚导航" className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="link-grow font-sans text-[14px] text-ink-2 transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="text-center font-sans text-[13px] leading-[1.6] text-ink-3">
            依据：{BOOK_INFO.author}《{BOOK_INFO.title}》，{BOOK_INFO.publisher}，{BOOK_INFO.edition}，ISBN {BOOK_INFO.isbn}
          </p>
        </div>

        {/* 3. 底行：边界声明 */}
        <div className="flex flex-col items-center gap-3 border-t border-line pt-6 text-center">
          <SealMark size={24} className="opacity-80" />
          <p className="font-sans text-[12.5px] leading-[1.6] text-ink-3">
            本站为学习性解读，不替代原书。支持夜间模式，可在导航栏右侧切换。
          </p>
        </div>
      </div>
    </footer>
  );
}
