/**
 * useFavorites — 收藏状态（design.md §7 收藏）
 *
 * - 持久化：localStorage `zgf:favs`（字符串数组，元素为专题/里程碑 id，如 'T02'、'M06'）
 * - 同一页面内多个组件通过自定义事件同步；跨标签页通过 storage 事件同步
 *
 * API:
 *   const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites()
 *   - favorites: string[] 当前收藏 id 列表
 *   - isFavorite(id): boolean
 *   - toggleFavorite(id): 返回切换后的收藏状态（true=已收藏）
 */
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'zgf:favs';
const EVENT = 'zgf:favs-changed';

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function write(next: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* 静默 */
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(read);

  useEffect(() => {
    const sync = () => setFavorites(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback((id: string): boolean => {
    const cur = read();
    const has = cur.includes(id);
    write(has ? cur.filter((x) => x !== id) : [...cur, id]);
    return !has;
  }, []);

  const clearFavorites = useCallback(() => write([]), []);

  return { favorites, isFavorite, toggleFavorite, clearFavorites };
}
