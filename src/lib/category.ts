/**
 * 课题分类色点（design.md §6.5）：
 * 自我与成长=墨 / 关系与处事=灰青 / 权力与声誉=金棕 / 局限与安放=朱砂
 */
import type { TopicCategory } from '@/data/types';

export const CATEGORY_DOT: Record<TopicCategory, string> = {
  自我与成长: 'var(--ink)',
  关系与处事: 'var(--teal)',
  权力与声誉: 'var(--gold)',
  局限与安放: 'var(--cinnabar)',
};
