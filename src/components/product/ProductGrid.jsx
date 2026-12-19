import { PackageSearch } from 'lucide-react';
import ProductCard from './ProductCard';
import Button from '../common/Button';

export default function ProductGrid({ products, onClearFilters, emptyTitle, emptySubtitle }) {
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
          <PackageSearch className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-[#2c4152]">
          {emptyTitle || 'No matching products found'}
        </h2>
        <p className="mt-1.5 max-w-md text-xs sm:text-sm text-slate-600">
          {emptySubtitle ||
            'Try clearing one or more active filters or searching with a broader term.'}
        </p>
        {onClearFilters && (
          <Button variant="primary" size="md" onClick={onClearFilters} className="mt-5">
            Clear All Filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
