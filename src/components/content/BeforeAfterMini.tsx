/**
 * BeforeAfterMini — §10 旧问题反复的小一号 BeforeAfter 变体（milestone-detail.md §10）
 * 「曾以为解决了 / 后来又出现」双栏对照（移动堆叠），用于表达"没有彻底解决"。
 */
import { Undo2, Repeat } from 'lucide-react';

interface BeforeAfterMiniProps {
  /** 曾以为解决了（一般取结果段第一条） */
  thought: string;
  /** 后来又出现（取旧问题反复） */
  relapse: string;
}

export default function BeforeAfterMini({ thought, relapse }: BeforeAfterMiniProps) {
  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-8">
      <div className="border-l-[3px] border-teal pl-4">
        <div className="mb-1.5 flex items-center gap-1.5 font-sans text-[12.5px] font-medium tracking-[0.06em] text-teal">
          <Undo2 size={14} strokeWidth={1.5} aria-hidden />
          曾以为解决了
        </div>
        <p className="text-[14px] leading-[1.85] text-ink-2">{thought}</p>
      </div>
      <div className="border-l-[3px] border-cinnabar pl-4">
        <div className="mb-1.5 flex items-center gap-1.5 font-sans text-[12.5px] font-medium tracking-[0.06em] text-cinnabar">
          <Repeat size={14} strokeWidth={1.5} aria-hidden />
          后来又出现
        </div>
        <p className="text-[14px] leading-[1.85] text-ink">{relapse}</p>
      </div>
    </div>
  );
}
