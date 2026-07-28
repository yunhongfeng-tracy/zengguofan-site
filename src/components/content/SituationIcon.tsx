/**
 * SituationIcon — §1 外部处境段首 48px 处境图标（milestone-detail.md §1）
 * 高峰=金棕折线峰 / 低谷=灰青折线谷 / 转折=朱砂折点。
 */
import type { MilestoneMood } from './milestone-utils';

const KIND: Record<MilestoneMood, 'peak' | 'valley' | 'turn'> = {
  peak: 'peak',
  valley: 'valley',
  axis: 'turn',
  closing: 'turn',
};

export default function SituationIcon({ mood }: { mood: MilestoneMood }) {
  const kind = KIND[mood];
  const stroke =
    kind === 'peak' ? 'var(--gold-deep)' : kind === 'valley' ? 'var(--teal)' : 'var(--cinnabar)';
  const d =
    kind === 'peak'
      ? 'M4 38 L16 28 L24 32 L36 12 L44 16'
      : kind === 'valley'
        ? 'M4 12 L16 24 L24 20 L34 38 L44 32'
        : 'M4 36 L20 36 L25 31 L29 12 L44 12';
  const label = kind === 'peak' ? '高峰处境' : kind === 'valley' ? '低谷处境' : '转折处境';

  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      className="shrink-0"
    >
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {kind === 'turn' && <circle cx="27" cy="21.5" r="3.5" fill="var(--cinnabar)" />}
    </svg>
  );
}
