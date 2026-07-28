/**
 * content 页面共享的里程碑派生工具（数据全部来自 @/data，这里只做切分与配对，不新增内容）。
 */
import type { Milestone } from '@/data/types';
import type { BeforeAfterRow } from '@/components/BeforeAfter';

/** 页头切片图氛围（milestone-detail.md §4） */
export type MilestoneMood = 'valley' | 'peak' | 'axis' | 'closing';

export const MILESTONE_MOOD: Record<string, MilestoneMood> = {
  M01: 'valley',
  M04: 'valley',
  M05: 'valley',
  M10: 'valley',
  M02: 'peak',
  M03: 'peak',
  M07: 'peak',
  M09: 'peak',
  M06: 'axis',
  M08: 'closing',
  M11: 'closing',
};

export function moodOf(id: string): MilestoneMood {
  return MILESTONE_MOOD[id] ?? 'peak';
}

/** 按中文分号/句号切分子句 */
export function splitClauses(text: string): string[] {
  return text
    .split(/[；;。]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * §7 BeforeAfter 行（milestone-detail.md §7）：
 * - 维度名取 adjustmentKeywords，左栏取 formerSelf 子句，右栏取 adjustments（3–4 行）
 * - 末行强制「这一点没有变」（after: null），左栏取旧问题反复的第一句——局限的强制表达
 */
export function buildBeforeAfterRows(m: Milestone): BeforeAfterRow[] {
  const clauses = splitClauses(m.formerSelf);
  const rows: BeforeAfterRow[] = m.adjustments.slice(0, 4).map((after, i) => ({
    dimension: m.adjustmentKeywords[i] ?? `做法 ${i + 1}`,
    before: clauses.length > 0 ? clauses[i % clauses.length] : m.formerSelf,
    after,
  }));
  const residue = m.recurrences.length > 0 ? splitClauses(m.recurrences[0])[0] : undefined;
  rows.push({
    dimension: '没有变的部分',
    before: residue ?? clauses[clauses.length - 1] ?? m.formerSelf,
    after: null,
  });
  return rows;
}

/** 安全取第 n 条摘录（不足时回退到最后一条） */
export function pickExcerpt(m: Milestone, preferred: number) {
  if (m.excerpts.length === 0) return null;
  return m.excerpts[Math.min(preferred, m.excerpts.length - 1)];
}

/** 摘录来源行：`章名 · PDF p.xx` */
export function excerptSource(ex: { chapterTitle: string; pdfPage: number }): string {
  return `${ex.chapterTitle} · PDF p.${ex.pdfPage}`;
}
