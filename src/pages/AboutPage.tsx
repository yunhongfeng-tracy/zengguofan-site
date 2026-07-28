/**
 * 关于与来源 `/about` — 信任与边界页（about.md）
 * 书目信息 → 内容产生方式 → 四层内容区分对照表（渲染真实 ContentTag 组件，本页核心）
 * → 非电子书替代声明 → 引用与版权边界 → 关于这个网站本身（收尾句为全页最安静的动画）。
 */
import { motion } from 'framer-motion';
import { BOOK_INFO, getMilestone } from '@/data';
import ContentTag from '@/components/ContentTag';
import { excerptSource } from '@/components/content/milestone-utils';

const EASE: [number, number, number, number] = [0.22, 0.61, 0.36, 1];

/** 四层内容区分对照表（about.md §4） */
const LAYER_ROWS: { key: string; title: string; note: string }[] = [
  {
    key: 'excerpt',
    title: '原书摘录',
    note: '原书原文的短句节选，带章节与 PDF 页码——可以直接引用。',
  },
  {
    key: 'fact',
    title: '事实概括',
    note: '对原书记述的事件做压缩转述——可信，但可能有取舍。',
  },
  {
    key: 'interpretation',
    title: '编辑解读',
    note: '本站的理解与分析——是一种观点，不是史实。',
  },
  {
    key: 'reflection',
    title: '延伸思考 / 实践建议',
    note: '面向现代读者的迁移——请自行判断适用性。',
  },
];

function LayerSample({ layerKey }: { layerKey: string }) {
  // 原书摘录样本直接取数据中的真实摘录（带章节与 PDF 页码）
  if (layerKey === 'excerpt') {
    const ex = getMilestone('M01')?.excerpts[1];
    return (
      <ContentTag layer="excerpt" source={ex ? excerptSource(ex) : undefined}>
        <p>「{ex?.text ?? ''}」</p>
      </ContentTag>
    );
  }
  if (layerKey === 'fact') {
    return (
      <ContentTag layer="fact">
        <p>（示例样式）这里是对原书记述的压缩转述：保留时间、事件与结果，删去细节铺陈。</p>
      </ContentTag>
    );
  }
  if (layerKey === 'interpretation') {
    return (
      <ContentTag layer="interpretation">
        <p>（示例样式）这里是本站的理解与分析：它帮助我们阅读，但不等于原书的立场。</p>
      </ContentTag>
    );
  }
  return (
    <div className="space-y-4">
      <ContentTag layer="reflection">
        <p>（示例样式）如果这件事发生在你这周的工作里，你会先动哪一环？</p>
      </ContentTag>
      <ContentTag layer="action" actionId="about-sample">
        <p>（示例样式）这是一条面向现代读者的实践建议，可以勾选“我已完成”。</p>
      </ContentTag>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-reading px-4 pb-24 pt-10 md:px-8 md:pt-14">
      {/* ---------------- 页头 ---------------- */}
      <header>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="font-serif text-[30px] font-bold leading-[1.35] tracking-[0.02em] text-ink md:text-[40px] md:leading-[1.3]"
        >
          关于与来源
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
          className="mt-4 text-[16px] leading-[1.85] text-ink-2 md:text-[17px]"
        >
          这个网站把一个人的一生当作学习材料。材料有出处，解读有边界。
        </motion.p>
      </header>

      {/* ---------------- 书目信息 ---------------- */}
      <motion.section
        aria-labelledby="about-book-h"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-20% 0px' }}
        transition={{ duration: 0.48, ease: EASE }}
        className="mt-12"
      >
        <h2 id="about-book-h" className="sr-only">
          书目信息
        </h2>
        <div className="rounded-r-card border-l-[3px] border-gold-deep bg-paper-2 p-6">
          <dl className="space-y-2.5">
            {(
              [
                ['书名', `《${BOOK_INFO.title}》`],
                ['作者', BOOK_INFO.author],
                ['出版社', BOOK_INFO.publisher],
                ['版本', BOOK_INFO.edition],
                ['ISBN', BOOK_INFO.isbn],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-4">
                <dt className="w-16 shrink-0 font-sans text-[13px] tracking-[0.06em] text-ink-3">
                  {k}
                </dt>
                <dd className={k === 'ISBN' ? 'tnum font-sans text-[15px] text-ink' : 'text-[15px] text-ink'}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-3 text-[14px] leading-[1.7] text-ink-2">
          站内所有“原书摘录”均出自此版本，并标注章节与 PDF 页码。
        </p>
      </motion.section>

      {/* ---------------- 内容产生方式 ---------------- */}
      <section aria-labelledby="about-how-h" className="mt-16">
        <h2
          id="about-how-h"
          className="mb-5 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
        >
          内容产生方式
        </h2>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-12% 0px' }}
          variants={{ show: { transition: { staggerChildren: 0.12 } } }}
          className="space-y-5"
        >
          {[
            '结构与主线：以原书叙事为骨架，按“问题—处境—发现—调整”重组为课题与里程碑两条主线。',
            '取舍：只保留与“自我认识与自我调整”相关的材料；军事、政治细节从简。',
            '立场：不神化、不翻案、不熬鸡汤；保留争议、代价与局限。',
          ].map((text) => (
            <motion.div
              key={text.slice(0, 8)}
              variants={{
                hidden: { opacity: 0, y: 24 },
                show: { opacity: 1, y: 0, transition: { duration: 0.48, ease: EASE } },
              }}
            >
              <ContentTag layer="interpretation">
                <p>{text}</p>
              </ContentTag>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ---------------- 四层内容区分（本页核心） ---------------- */}
      <section aria-labelledby="about-layers-h" className="mt-16">
        <h2
          id="about-layers-h"
          className="mb-2 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
        >
          这个网站里的文字有四种可信度
        </h2>
        <p className="mb-8 text-[15px] leading-[1.85] text-ink-2">
          每一层都有固定的视觉样式。先看样式，再看解释：
        </p>
        <div className="space-y-8">
          {LAYER_ROWS.map((row, i) => (
            <motion.div
              key={row.key}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-10% 0px' }}
              variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: i * 0.05 } } }}
              className="grid items-start gap-4 md:grid-cols-[1.2fr_1fr]"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
                }}
              >
                <LayerSample layerKey={row.key} />
              </motion.div>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
                }}
              >
                <h3 className="mb-1 font-serif text-[17px] font-semibold text-ink">{row.title}</h3>
                <p className="text-[14.5px] leading-[1.8] text-ink-2">{row.note}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>
        <p className="mt-8 font-sans text-[13px] leading-[1.7] text-cinnabar">
          如果一个页面没有任何标签，那它属于编辑写作，不应作为史料引用。
        </p>
      </section>

      {/* ---------------- 非电子书替代声明 ---------------- */}
      <motion.section
        aria-labelledby="about-not-ebook-h"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.48, ease: EASE }}
        className="mt-16"
      >
        <h2
          id="about-not-ebook-h"
          className="mb-5 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
        >
          本站不是电子书的替代品
        </h2>
        <p className="mb-4 text-[16px] leading-[1.85] text-ink">
          这个网站是一种读法，不是那本书。
        </p>
        <ul className="space-y-3">
          {[
            '本站不是《曾国藩传》的电子版或摘要版，不展示整章原文。',
            '本站内容是二次创作的学习性解读，不能替代阅读原书。',
            '建议的用法：在本站认领自己的问题 → 去原书读完整章节 → 回本站对照里程碑。',
          ].map((text) => (
            <li key={text.slice(0, 10)} className="flex items-start gap-2.5 text-[15px] leading-[1.85] text-ink-2">
              <span aria-hidden className="mt-[11px] inline-block size-1.5 shrink-0 bg-cinnabar" />
              {text}
            </li>
          ))}
        </ul>
      </motion.section>

      {/* ---------------- 引用与版权边界 ---------------- */}
      <section aria-labelledby="about-copyright-h" className="mt-16">
        <h2
          id="about-copyright-h"
          className="mb-5 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
        >
          引用与版权边界
        </h2>
        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-12% 0px' }}
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}
          className="space-y-3"
        >
          {[
            '引用长度：站内“原书摘录”单段不超过 120 字，仅为注明出处的合理引用。',
            '来源标注：每条摘录均标注章节与 PDF 页码，便于回到原书核对上下文。',
            '原书版权归作者张宏杰与民主与建设出版社所有。',
            '本站解读文字可按“署名—非商业”方式转载，需保留来源链接；原书摘录部分的版权不在本站。',
          ].map((text) => (
            <motion.li
              key={text.slice(0, 10)}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
              }}
              className="flex items-start gap-2.5 text-[15px] leading-[1.85] text-ink-2"
            >
              <span aria-hidden className="mt-[11px] inline-block size-1.5 shrink-0 bg-gold-deep" />
              {text}
            </motion.li>
          ))}
        </motion.ul>
      </section>

      {/* ---------------- 关于这个网站本身 ---------------- */}
      <section aria-labelledby="about-self-h" className="mt-16">
        <h2
          id="about-self-h"
          className="mb-5 font-serif text-[24px] font-semibold leading-[1.4] tracking-[0.02em] text-ink md:text-[28px]"
        >
          关于这个网站本身
        </h2>
        <div className="space-y-4 text-[16px] leading-[1.85] text-ink">
          <p>
            为什么做：我们把一部经典传记当作一份“自我调整样本”来重读——一个人如何在六十一年的时间里，
            一遍遍发现自己的问题，又一遍遍调整做法。这份样本对今天的读者仍然有参照价值。
          </p>
          <p>
            为谁做：为正在处理具体人生问题的现代读者——坚持不下来的人、与人冲突的人、
            在大环境里动弹不得的人、开始接受局限的人。
          </p>
          <p className="text-ink-2">
            没有什么：没有社区，没有打卡，没有成功学课程。读完离开，去做你的事。
          </p>
        </div>

        {/* 收尾句：全页最安静的动画（仅透明度 800ms，无位移） */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-40% 0px' }}
          transition={{ duration: 0.8 }}
          className="py-16 text-center font-serif text-[19px] leading-[1.9] text-ink"
        >
          他用了六十一年认识自己。
          <br />
          这个网站能做的，只是陪你开始。
        </motion.p>
      </section>
    </div>
  );
}
