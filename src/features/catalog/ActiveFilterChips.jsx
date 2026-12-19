import { X } from 'lucide-react';
import { CATEGORY_LABELS, PRICE_BUCKETS } from '../../utils/catalogFilters';

export default function ActiveFilterChips({
  filters,
  onRemoveArrayFilter,
  onClearQuery,
  onClearSubCategory,
  onClearCollection,
  onClearAll,
}) {
  const chips = [];

  if (filters.query) {
    chips.push({
      id: `query-${filters.query}`,
      label: `Search: "${filters.query}"`,
      onRemove: onClearQuery,
    });
  }

  if (filters.subCategory) {
    chips.push({
      id: `sub-${filters.subCategory}`,
      label: `Subcategory: ${filters.subCategory}`,
      onRemove: onClearSubCategory,
    });
  }

  if (filters.collection) {
    chips.push({
      id: `collection-${filters.collection}`,
      label: `Collection: ${filters.collection}`,
      onRemove: onClearCollection,
    });
  }

  for (const cat of filters.categories) {
    chips.push({
      id: `cat-${cat}`,
      label: CATEGORY_LABELS[cat] || cat,
      onRemove: () => onRemoveArrayFilter('categories', cat),
    });
  }

  for (const gender of filters.genders) {
    chips.push({
      id: `gender-${gender}`,
      label: `Gender: ${gender}`,
      onRemove: () => onRemoveArrayFilter('genders', gender),
    });
  }

  for (const bucketId of filters.priceRanges) {
    const bucket = PRICE_BUCKETS.find((b) => b.id === bucketId);
    chips.push({
      id: `price-${bucketId}`,
      label: bucket ? bucket.label : bucketId,
      onRemove: () => onRemoveArrayFilter('priceRanges', bucketId),
    });
  }

  for (const brand of filters.brands) {
    chips.push({
      id: `brand-${brand}`,
      label: brand,
      onRemove: () => onRemoveArrayFilter('brands', brand),
    });
  }

  for (const size of filters.sizes) {
    chips.push({
      id: `size-${size}`,
      label: `Size: ${size}`,
      onRemove: () => onRemoveArrayFilter('sizes', size),
    });
  }

  for (const color of filters.colors) {
    chips.push({
      id: `color-${color}`,
      label: `Colour: ${color}`,
      onRemove: () => onRemoveArrayFilter('colors', color),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 py-2" aria-label="Active filters">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-[#2c4152] transition-colors hover:border-[#2c4152] hover:bg-slate-50 cursor-pointer"
        >
          <span>{chip.label}</span>
          <X className="h-3 w-3 text-slate-500" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="ml-1 text-xs font-semibold text-[#866528] hover:text-[#2c4152] hover:underline cursor-pointer"
      >
        Clear All
      </button>
    </div>
  );
}
