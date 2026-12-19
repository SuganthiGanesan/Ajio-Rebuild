import { X } from 'lucide-react';
import Button from '../../components/common/Button';
import FilterPanel from './FilterPanel';

export default function FilterDrawer({
  isOpen,
  onClose,
  facets,
  filters,
  onToggleFilter,
  onClearAll,
  activeCount,
  resultCount,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Product filters">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-[88%] max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2c4152]">
            Filters {activeCount > 0 ? `(${activeCount})` : ''}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <FilterPanel
            facets={facets}
            filters={filters}
            onToggleFilter={onToggleFilter}
            onClearAll={onClearAll}
            activeCount={activeCount}
          />
        </div>

        <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-4 py-3">
          <Button variant="outline" size="md" onClick={onClearAll} className="flex-1">
            Reset
          </Button>
          <Button variant="primary" size="md" onClick={onClose} className="flex-1">
            Show {resultCount} Items
          </Button>
        </div>
      </aside>
    </div>
  );
}
