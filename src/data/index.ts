import { milestones } from './milestones';
import { topics } from './topics';
import { chapters } from './chapters';
import type { Milestone, Topic, Chapter } from './types';

export { milestones, topics, chapters };
export type { Milestone, Topic, Chapter };

export const getMilestone = (idOrSlug: string) =>
  milestones.find(m => m.id === idOrSlug || m.slug === idOrSlug);
export const getTopic = (idOrSlug: string) =>
  topics.find(t => t.id === idOrSlug || t.slug === idOrSlug);
export const getChapter = (id: string) => chapters.find(c => c.id === id);

export const topicsOfMilestone = (milestoneId: string) =>
  topics.filter(t => t.milestoneIds.includes(milestoneId));
export const milestonesOfTopic = (topicId: string) => {
  const t = getTopic(topicId);
  return t ? milestones.filter(m => t.milestoneIds.includes(m.id)) : [];
};
export const chaptersOfMilestone = (milestoneId: string) => {
  const m = getMilestone(milestoneId);
  return m ? chapters.filter(c => m.chapterIds.includes(c.id)) : [];
};
export const relatedTopics = (topicId: string) => {
  const t = getTopic(topicId);
  return t ? topics.filter(x => t.relatedTopicIds.includes(x.id)) : [];
};

export const TOPIC_CATEGORIES = ['自我与成长', '关系与处事', '权力与声誉', '局限与安放'] as const;
export const FOCUS_MILESTONE_IDS = ['M02', 'M04', 'M06', 'M08', 'M10'];
export const BOOK_INFO = {
  title: '曾国藩传', author: '张宏杰', publisher: '民主与建设出版社',
  edition: '2019年1月第1版', isbn: '978-7-5139-2109-1',
};
