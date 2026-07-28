/**
 * useTheme — 全站主题状态（design.md §2.2 / §7 夜间模式）
 *
 * - 持久化：localStorage `zgf:theme`，值为 'light' | 'dark' | 'system'（默认 'system'）
 * - 通过 `<html data-theme="light|dark">` 切换 CSS 变量（见 src/index.css）
 * - 'system' 时跟随 prefers-color-scheme，并监听系统变化
 *
 * API:
 *   const { theme, resolvedTheme, setTheme, toggle } = useTheme()
 *   - theme: 用户选择（含 'system'）
 *   - resolvedTheme: 实际生效的 'light' | 'dark'
 *   - setTheme(mode): 切换并持久化
 *   - toggle(): 在 light/dark 间直接切换（Navbar 主题按钮用）
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'zgf:theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function readStored(): ThemeMode {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
  } catch {
    return 'system';
  }
}

function subscribeMedia(cb: () => void) {
  const m = media();
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(() => readStored());
  const systemDark = useSyncExternalStore(subscribeMedia, () => media().matches);

  const resolvedTheme: ResolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  // 同步到 <html data-theme>（外部系统）
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* localStorage 不可用时静默 */
    }
    setThemeState(mode);
  }, []);

  const toggle = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  return { theme, resolvedTheme, setTheme, toggle };
}
