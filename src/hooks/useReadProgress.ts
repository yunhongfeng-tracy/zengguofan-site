/**
 * useReadProgress — 已读与阅读进度（design.md §7 阅读进度/已读）
 *
 * - `zgf:read`：已读 id 集合（字符串数组，如 'T02'、'M06'）
 * - `zgf:progress`：id → 0~1 的滚动进度（由 ReadingProgressBar 随滚动写入）
 * - ≥90% 时 ReadingProgressBar 自动提示标记已读（Toast）
 *
 * API:
 *   const { readIds, isRead, markRead, unmarkRead, toggleRead, getProgress, setProgress } = useReadProgress()
 *   - isRead(id): boolean
 *   - markRead(id) / unmarkRead(id) / toggleRead(id): 已读切换
 *   - getProgress(id): 0~1
 *   - setProgress(id, v): 写入进度（只增不减，保留历史最高进度）
 */
import { useCallback, useEffect, useState } from 'react';

const READ_KEY = 'zgf:read';
const PROGRESS_KEY = 'zgf:progress';
const EVENT = 'zgf:read-changed';

function readIds(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readProgress(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
    return v && typeof v === 'object' ? (v as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function notify() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useReadProgress() {
  const [read, setRead] = useState<string[]>(readIds);
  const [progress, setProgressMap] = useState<Record<string, number>>(readProgress);

  useEffect(() => {
    const sync = () => {
      setRead(readIds());
      setProgressMap(readProgress());
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isRead = useCallback((id: string) => read.includes(id), [read]);

  const markRead = useCallback((id: string) => {
    const cur = readIds();
    if (!cur.includes(id)) {
      try {
        localStorage.setItem(READ_KEY, JSON.stringify([...cur, id]));
      } catch {
        /* 静默 */
      }
      notify();
    }
  }, []);

  const unmarkRead = useCallback((id: string) => {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(readIds().filter((x) => x !== id)));
    } catch {
      /* 静默 */
    }
    notify();
  }, []);

  const toggleRead = useCallback(
    (id: string): boolean => {
      if (readIds().includes(id)) {
        unmarkRead(id);
        return false;
      }
      markRead(id);
      return true;
    },
    [markRead, unmarkRead],
  );

  const getProgress = useCallback((id: string) => progress[id] ?? 0, [progress]);

  const setProgress = useCallback((id: string, v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    const cur = readProgress();
    if ((cur[id] ?? 0) >= clamped) return; // 只增不减
    cur[id] = clamped;
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(cur));
    } catch {
      /* 静默 */
    }
    notify();
  }, []);

  return { readIds: read, isRead, markRead, unmarkRead, toggleRead, getProgress, setProgress };
}
