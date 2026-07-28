/**
 * toast — 全局轻提示触发函数（UI 见 src/components/Toast.tsx 的 ToastViewport）
 *
 *   import { toast } from '@/lib/toast'
 *   toast('已收藏，可在课题页筛选查看')
 */

export const TOAST_EVENT = 'zgf:toast';

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }));
}
