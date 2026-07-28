# 数据契约（所有开发子代理必须遵守）

内容数据统一放在 `src/data/`，由构建期静态引入，不依赖任何运行时接口。

## 文件
- `src/data/types.ts` — 类型定义（如下）
- `src/data/milestones.ts` — `export const milestones: Milestone[]`（11 条，按 id 排序）
- `src/data/topics.ts` — `export const topics: Topic[]`（10 条）
- `src/data/chapters.ts` — `export const chapters: Chapter[]`（17 条）
- `src/data/index.ts` — 汇总导出 + 查询工具：`getMilestone(id)`, `getTopic(id)`, `getChapter(id)`, `topicsOfMilestone(mid)`, `milestonesOfTopic(tid)`, `chaptersOfMilestone(mid)`

## 类型定义（types.ts）
```ts
export interface Excerpt { text: string; chapterId: string; chapterTitle: string; pdfPage: number; }
export interface Source { chapterId: string; chapterTitle: string; pdfPageStart: number; pdfPageEnd: number; note?: string; }

export interface Milestone {
  id: string;            // "M01"
  slug: string;          // 英文短横线
  title: string;         // "大悔大悟"
  period: string;
  summary: string;       // 一句话变化概括
  situationKeywords: string[];
  mindsetKeywords: string[];
  discoveryKeywords: string[];
  adjustmentKeywords: string[];
  externalSituation: string;
  mindset: string;
  formerSelf: string;
  triggerEvents: string[];
  discoveries: string[];
  newDemands: string[];
  adjustments: string[];
  outcomes: string[];
  costs: string[];
  recurrences: string[];
  chapterIds: string[];
  topicIds: string[];
  excerpts: Excerpt[];
  editorialNote: string;
}

export interface CaseStudy {
  milestoneId: string; stage: string; caseSummary: string;
  initialApproach: string; failureFeedback: string; discovery: string;
  adjustment: string; outcome: string; sourceNote: string;
}
export interface Topic {
  id: string;            // "T01"
  slug: string;
  title: string;
  category: '自我与成长' | '关系与处事' | '权力与声誉' | '局限与安放';
  question: string;
  symptoms: string[];
  commonMistakes: string[];
  milestoneIds: string[];
  caseStudies: CaseStudy[];
  limitations: string[];
  actions: string[];
  editorialNote: string;
  sources: Source[];
  relatedTopicIds: string[];
}

export interface Chapter {
  id: string;            // "C01"
  order: number;         // 1-17
  volume: string;        // "第一卷 京官时代"
  title: string;
  pdfPageStart: number;
  pdfPageEnd: number;
  sections: string[];    // 小节标题
  intro: string;         // 导读
}
```

## 地形图派生数据（在 `src/data/terrain.ts` 中由开发方定义）
为 11 个里程碑定义可视化坐标（人工标注的语义值，非精确史实）：
```ts
export interface TerrainPoint {
  milestoneId: string;
  externalLevel: number;   // 外部处境 -2(低谷)…+2(高峰)，语义档位
  band: { inner: number; flexible: number; restraint: number }; // 三条状态带 0..2 档位
  terrainType: 'peak' | 'valley' | 'turn' | 'plain';
}
```
M06 必须是 `terrainType: 'turn'` 且为视觉中轴。

## 内容分层渲染约定
- 摘录 → `<figure class="excerpt">` + 「原书摘录 · 第X章 · PDF第N页」
- 事实概括字段（externalSituation 等）→ 正文
- editorialNote → 标签「编辑解读」（里程碑）/「延伸思考」（专题）
- actions → 标签「实践建议」
- limitations → 标签「适用边界」

## localStorage 键
- `zgf:favorites` → string[]（topicIds + milestoneIds）
- `zgf:progress` → { [contentId]: number }（0-1 滚动进度）
- `zgf:theme` → 'light' | 'dark'
