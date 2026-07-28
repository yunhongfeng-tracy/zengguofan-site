/**
 * PageStub — 路由占位页（页面 Agent 将替换为正式实现）
 */
import { Link } from 'react-router';

export default function PageStub({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mx-auto flex w-full max-w-page flex-col items-start gap-4 px-4 py-24 md:px-8">
      <h1 className="font-serif text-[30px] font-bold leading-[1.35] text-ink md:text-[40px]">{title}</h1>
      {note && <p className="text-[17px] leading-[1.85] text-ink-2">{note}</p>}
      <Link to="/" className="link-grow mt-4 font-sans text-[14px] text-cinnabar">
        回到首页 →
      </Link>
    </div>
  );
}
