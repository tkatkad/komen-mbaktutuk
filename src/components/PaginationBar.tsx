import type { PaginationMeta } from '../types';

export const ADMIN_PAGE_LIMITS = [5, 10, 20, 30, 50, 100, 200, 500] as const;

interface PaginationBarProps {
  pagination: PaginationMeta;
  rowCount: number;
  noun: string;
  isEn?: boolean;
  onPageChange: (page: number) => void;
}

function buildPageNumbers(curr: number, totalPages: number): Array<number | '...'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | '...'> = [1];
  const left = Math.max(2, curr - 1);
  const right = Math.min(totalPages - 1, curr + 1);
  if (left > 2) pages.push('...');
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < totalPages - 1) pages.push('...');
  pages.push(totalPages);
  return pages;
}

export function PaginationBar({
  pagination,
  rowCount,
  noun,
  isEn = false,
  onPageChange,
}: PaginationBarProps) {
  const { page, limit, total, totalPages } = pagination;
  if (!total) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(total, (page - 1) * limit + rowCount);
  const numbers = buildPageNumbers(page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs">
      <span className="text-xs font-semibold text-slate-600">
        {isEn
          ? `Showing ${from}–${to} of ${total} ${noun} (Page ${page}/${totalPages})`
          : `Menampilkan ${from}–${to} dari ${total} ${noun} (Hal ${page}/${totalPages})`}
      </span>
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isEn ? 'Prev' : 'Sebelumnya'}
          </button>
          {numbers.map((item, idx) =>
            item === '...' ? (
              <span key={`e-${idx}`} className="px-1 text-xs text-slate-400">
                &hellip;
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg border px-2 text-xs font-semibold transition ${
                  item === page
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isEn ? 'Next' : 'Berikutnya'}
          </button>
        </div>
      )}
    </div>
  );
}
