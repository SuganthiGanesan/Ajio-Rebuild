export const CATEGORY_LABELS = {
  men: 'Men',
  women: 'Women',
  kids: 'Kids',
  beauty: 'Beauty',
  'home-kitchen': 'Home & Kitchen',
};

export const PRICE_BUCKETS = [
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-1999', label: '₹1,000 – ₹1,999', min: 1000, max: 1999 },
  { id: '2000-2999', label: '₹2,000 – ₹2,999', min: 2000, max: 2999 },
  { id: '3000-plus', label: '₹3,000 & Above', min: 3000, max: Infinity },
];

export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Customer Rating' },
];

export function slugifyValue(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function extractFacetOptions(products) {
  const categorySet = new Set();
  const genderSet = new Set();
  const brandSet = new Set();
  const sizeSet = new Set();
  const colorMap = new Map();

  for (const product of products) {
    if (product.category) categorySet.add(product.category);
    if (product.gender) genderSet.add(product.gender);
    if (product.brand) brandSet.add(product.brand);
    for (const size of product.sizes || []) {
      sizeSet.add(size);
    }
    for (const color of product.colors || []) {
      if (color?.name && !colorMap.has(color.name)) {
        colorMap.set(color.name, color.hex || '#2c4152');
      }
    }
  }

  return {
    categories: Array.from(categorySet),
    genders: Array.from(genderSet),
    brands: Array.from(brandSet).sort(),
    sizes: Array.from(sizeSet),
    colors: Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex })),
  };
}

export function filterAndSortProducts(products, filters) {
  const {
    query = '',
    categories = [],
    subCategory = '',
    brands = [],
    priceRanges = [],
    sizes = [],
    colors = [],
    genders = [],
    collection = '',
    sortBy = 'popularity',
  } = filters;

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (normalizedQuery) {
      const searchable = [
        product.title,
        product.brand,
        product.category,
        CATEGORY_LABELS[product.category] || '',
        product.subCategory,
        product.gender,
        product.description,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(normalizedQuery)) return false;
    }

    if (categories.length > 0 && !categories.includes(product.category)) {
      return false;
    }

    if (subCategory && slugifyValue(product.subCategory) !== slugifyValue(subCategory)) {
      return false;
    }

    if (collection && slugifyValue(product.collection) !== slugifyValue(collection)) {
      return false;
    }

    if (genders.length > 0 && !genders.includes(product.gender)) {
      return false;
    }

    if (brands.length > 0 && !brands.includes(product.brand)) {
      return false;
    }

    if (priceRanges.length > 0) {
      const matchesBucket = priceRanges.some((bucketId) => {
        const bucket = PRICE_BUCKETS.find((b) => b.id === bucketId);
        if (!bucket) return false;
        return product.price >= bucket.min && product.price <= bucket.max;
      });
      if (!matchesBucket) return false;
    }

    if (sizes.length > 0) {
      const productSizes = product.sizes || [];
      if (!sizes.some((size) => productSizes.includes(size))) return false;
    }

    if (colors.length > 0) {
      const productColors = (product.colors || []).map((c) => c.name);
      if (!colors.some((c) => productColors.includes(c))) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount);
      break;
    case 'popularity':
    default:
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
  }

  return sorted;
}
