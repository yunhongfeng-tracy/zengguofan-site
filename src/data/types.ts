// 内容数据类型定义 —— 契约见 docs/data-contract.md
export interface Excerpt { text: string; chapterId: string; chapterTitle: string; pdfPage: number; }
export interface Source { chapterId: string; chapterTitle: string; pdfPageStart: number; pdfPageEnd: number; note?: string; }

export interface Milestone {
  id: string; slug: string; title: string; period: string; summary: string;
  situationKeywords: string[]; mindsetKeywords: string[]; discoveryKeywords: string[]; adjustmentKeywords: string[];
  externalSituation: string; mindset: string; formerSelf: string;
  triggerEvents: string[]; discoveries: string[]; newDemands: string[]; adjustments: string[];
  outcomes: string[]; costs: string[]; recurrences: string[];
  chapterIds: string[]; topicIds: string[]; excerpts: Excerpt[]; editorialNote: string;
}

export interface CaseStudy {
  milestoneId: string; stage: string; caseSummary: string;
  initialApproach: string; failureFeedback: string; discovery: string;
  adjustment: string; outcome: string; sourceNote: string;
}
export type TopicCategory = '自我与成长' | '关系与处事' | '权力与声誉' | '局限与安放';
export interface Topic {
  id: string; slug: string; title: string; category: TopicCategory;
  question: string; symptoms: string[]; commonMistakes: string[];
  milestoneIds: string[]; caseStudies: CaseStudy[];
  limitations: string[]; actions: string[]; editorialNote: string;
  sources: Source[]; relatedTopicIds: string[];
}

export interface Chapter {
  id: string; order: number; volume: string; title: string;
  pdfPageStart: number; pdfPageEnd: number; sections: string[]; intro: string;
  milestoneIds: string[]; topicIds: string[];
}
