/**
 * FavoriteButton — 收藏按钮（design.md §6.7）
 * lucide Bookmark，点击 240ms 填充动画；收藏时 Toast「已收藏，可在课题页筛选查看」。
 *
 *   <FavoriteButton id="T02" />              // 默认 18px
 *   <FavoriteButton id="M06" size={20} />
 */
import { Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavorites } from '@/hooks/useFavorites';
import { toast } from '@/lib/toast';
import { cn } from '@/lib/utils';

interface FavoriteButtonProps {
  id: string; // 专题/里程碑 id，如 'T02'、'M06'
  size?: number;
  className?: string;
}

export default function FavoriteButton({ id, size = 18, className }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(id);

  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={fav ? '取消收藏' : '收藏'}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = toggleFavorite(id);
        toast(now ? '已收藏，可在课题页筛选查看' : '已取消收藏');
      }}
      className={cn(
        'inline-flex items-center justify-center rounded-tag p-1.5 text-ink-3 transition-colors duration-200 hover:text-cinnabar',
        fav && 'text-cinnabar',
        className,
      )}
    >
      <motion.span
        key={String(fav)}
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
        className="inline-flex"
      >
        <Bookmark size={size} strokeWidth={1.5} fill={fav ? 'currentColor' : 'none'} aria-hidden />
      </motion.span>
    </button>
  );
}
