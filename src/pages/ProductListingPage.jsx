import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import ProductGrid from '../components/product/ProductGrid';
import FilterPanel from '../features/catalog/FilterPanel';
import FilterDrawer from '../features/catalog/FilterDrawer';
import SortBar from '../features/catalog/SortBar';
import ActiveFilterChips from '../features/catalog/ActiveFilterChips';
import { getAllProducts } from '../services/catalogService';
import {
  CATEGORY_LABELS,
  extractFacetOptions,
  filterAndSortProducts,
  slugifyValue,
} from '../utils/catalogFilters';
import {
  clearAllFilters,
  setCatalogQuery,
  setCollectionFilter,
  setRoutePresetFilters,
  setSortBy,
  setSubCategory,
  toggleFilterValue,
} from '../redux/slices/catalogSlice';
import { setSearchQuery } from '../redux/slices/uiSlice';

function formatSlugTitle(slug) {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function ProductListingPage({ mode = 'all' }) {
  const { slug, department } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();

  const filters = useSelector((state) => state.catalog.filters);
  const sortBy = useSelector((state) => state.catalog.sortBy);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const allProducts = useMemo(() => getAllProducts(), []);
  const facets = useMemo(() => extractFacetOptions(allProducts), [allProducts]);

  const urlQuery = searchParams.get('q') || '';
  const urlSub = searchParams.get('sub') || '';

  useEffect(() => {
    let presetCategories = [];
    let presetBrands = [];
    let presetCollection = '';

    if (mode === 'category' && slug) {
      presetCategories = [slug];
    } else if (mode === 'department' && department) {
      presetCategories = [department];
    } else if (mode === 'brand' && slug) {
      const matchedBrand = allProducts.find((p) => slugifyValue(p.brand) === slugifyValue(slug))?.brand;
      if (matchedBrand) presetBrands = [matchedBrand];
    } else if (mode === 'collection' && slug) {
      presetCollection = slug;
    }

    dispatch(
      setRoutePresetFilters({
        categories: presetCategories,
        brands: presetBrands,
        subCategory: urlSub,
        collection: presetCollection,
        query: urlQuery,
      })
    );
    dispatch(setSearchQuery(urlQuery));
  }, [mode, slug, department, urlQuery, urlSub, allProducts, dispatch]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(allProducts, { ...filters, sortBy }),
    [allProducts, filters, sortBy]
  );

  const activeFilterCount =
    filters.categories.length +
    filters.genders.length +
    filters.brands.length +
    filters.priceRanges.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.subCategory ? 1 : 0) +
    (filters.collection ? 1 : 0) +
    (filters.query ? 1 : 0);

  const handleToggleFilter = (group, value) => {
    dispatch(toggleFilterValue({ group, value }));
  };

  const handleClearQuery = () => {
    dispatch(setCatalogQuery(''));
    dispatch(setSearchQuery(''));
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next);
  };

  const handleClearSubCategory = () => {
    dispatch(setSubCategory(''));
    const next = new URLSearchParams(searchParams);
    next.delete('sub');
    setSearchParams(next);
  };

  const handleClearAll = () => {
    dispatch(clearAllFilters());
    dispatch(setSearchQuery(''));
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  let pageTitle = 'All Fashion & Lifestyle';
  if (filters.query) {
    pageTitle = `Search Results for "${filters.query}"`;
  } else if (mode === 'category' && slug) {
    pageTitle = CATEGORY_LABELS[slug] || formatSlugTitle(slug);
  } else if (mode === 'department' && department) {
    pageTitle = CATEGORY_LABELS[department] || formatSlugTitle(department);
  } else if (mode === 'brand' && slug) {
    const matchedBrand = allProducts.find((p) => slugifyValue(p.brand) === slugifyValue(slug))?.brand;
    pageTitle = matchedBrand || formatSlugTitle(slug);
  } else if (mode === 'collection' && slug) {
    pageTitle = formatSlugTitle(slug);
  } else if (mode === 'brands') {
    pageTitle = 'All Featured Brands';
  } else if (mode === 'collections') {
    pageTitle = 'Curated Collections';
  }

  const breadcrumbItems = [{ label: 'Products', href: '/products' }];
  if (pageTitle !== 'All Fashion & Lifestyle') {
    breadcrumbItems.push({ label: pageTitle });
  }

  return (
    <Container className="py-6 sm:py-8">
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wide text-[#2c4152]">
            {pageTitle}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Discover curated styles across apparel, footwear, beauty &amp; home.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 rounded-sm border border-slate-200 bg-white p-4">
            <FilterPanel
              facets={facets}
              filters={filters}
              onToggleFilter={handleToggleFilter}
              onClearAll={handleClearAll}
              activeCount={activeFilterCount}
            />
          </div>
        </aside>

        {/* Main Listing Area */}
        <div className="lg:col-span-9 space-y-4">
          <SortBar
            totalCount={filteredProducts.length}
            sortBy={sortBy}
            onSortChange={(value) => dispatch(setSortBy(value))}
            onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
            activeFilterCount={activeFilterCount}
          />

          <ActiveFilterChips
            filters={filters}
            onRemoveArrayFilter={handleToggleFilter}
            onClearQuery={handleClearQuery}
            onClearSubCategory={handleClearSubCategory}
            onClearCollection={() => dispatch(setCollectionFilter(''))}
            onClearAll={handleClearAll}
          />

          <ProductGrid
            products={filteredProducts}
            onClearFilters={handleClearAll}
            emptyTitle={
              filters.query
                ? `No results for "${filters.query}"`
                : 'No products match the selected filters'
            }
          />
        </div>
      </div>

      <FilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        facets={facets}
        filters={filters}
        onToggleFilter={handleToggleFilter}
        onClearAll={handleClearAll}
        activeCount={activeFilterCount}
        resultCount={filteredProducts.length}
      />
    </Container>
  );
}
