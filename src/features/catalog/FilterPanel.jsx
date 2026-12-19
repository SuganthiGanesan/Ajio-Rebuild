import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CATEGORY_LABELS, PRICE_BUCKETS } from '../../utils/catalogFilters';

function FilterSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-200 py-3.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#2c4152] cursor-pointer"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

export default function FilterPanel({ facets, filters, onToggleFilter, onClearAll, activeCount }) {
  return (
    <div className="divide-y divide-slate-100">
      <div className="flex items-center justify-between pb-3">
        <span className="text-sm font-bold uppercase tracking-wider text-[#2c4152]">
          Refine By {activeCount > 0 ? `(${activeCount})` : ''}
        </span>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-[#866528] hover:text-[#2c4152] hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Category */}
      <FilterSection title="Category" defaultOpen>
        {facets.categories.map((cat) => {
          const checked = filters.categories.includes(cat);
          return (
            <label key={cat} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleFilter('categories', cat)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-[#2c4152]"
              />
              <span>{CATEGORY_LABELS[cat] || cat}</span>
            </label>
          );
        })}
      </FilterSection>

      {/* Gender */}
      <FilterSection title="Gender" defaultOpen>
        {facets.genders.map((gender) => {
          const checked = filters.genders.includes(gender);
          return (
            <label key={gender} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleFilter('genders', gender)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-[#2c4152]"
              />
              <span>{gender}</span>
            </label>
          );
        })}
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price" defaultOpen>
        {PRICE_BUCKETS.map((bucket) => {
          const checked = filters.priceRanges.includes(bucket.id);
          return (
            <label key={bucket.id} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleFilter('priceRanges', bucket.id)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-[#2c4152]"
              />
              <span>{bucket.label}</span>
            </label>
          );
        })}
      </FilterSection>

      {/* Brand */}
      <FilterSection title="Brands" defaultOpen>
        <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
          {facets.brands.map((brand) => {
            const checked = filters.brands.includes(brand);
            return (
              <label key={brand} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleFilter('brands', brand)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#2c4152]"
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Size */}
      <FilterSection title="Size" defaultOpen>
        <div className="flex flex-wrap gap-1.5">
          {facets.sizes.map((size) => {
            const selected = filters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => onToggleFilter('sizes', size)}
                aria-pressed={selected}
                className={`rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#2c4152] bg-[#2c4152] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-[#2c4152]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Colour */}
      <FilterSection title="Colour" defaultOpen>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {facets.colors.map((color) => {
            const checked = filters.colors.includes(color.name);
            return (
              <label key={color.name} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleFilter('colors', color.name)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#2c4152]"
                />
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full border border-slate-300 shrink-0"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                <span>{color.name}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>
    </div>
  );
}
