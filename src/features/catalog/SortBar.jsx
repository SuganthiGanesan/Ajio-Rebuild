import { SlidersHorizontal } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/catalogFilters';

export default function SortBar({
  totalCount,
  sortBy,
  onSortChange,
  onOpenMobileFilters,
  activeFilterCount,
  extraSortOptions = [],
}) {
  const options = [...extraSortOptions, ...SORT_OPTIONS];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 bg-[#f8f9fa] px-3.5 py-2.5 rounded-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#2c4152] hover:bg-slate-50 lg:hidden cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </button>

        <p className="text-xs sm:text-sm font-medium text-slate-600">
          <span className="font-bold text-[#2c4152]">{totalCount}</span>{' '}
          {totalCount === 1 ? 'Item Found' : 'Items Found'}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="catalog-sort" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Sort By
        </label>
        <select
          id="catalog-sort"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort products"
          className="rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-[#2c4152] focus:border-[#2c4152] focus:outline-none cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
