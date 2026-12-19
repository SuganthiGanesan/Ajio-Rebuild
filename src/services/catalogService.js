import { SAMPLE_PRODUCTS } from '../data/products';

export function getAllProducts() {
  return SAMPLE_PRODUCTS;
}

export function getProductBySlug(slug) {
  return SAMPLE_PRODUCTS.find((product) => product.slug === slug) || null;
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const explicitIds = product.relatedProductIds || [];
  const explicitMatches = explicitIds
    .map((id) => SAMPLE_PRODUCTS.find((item) => item.id === id))
    .filter(Boolean);

  if (explicitMatches.length >= limit) {
    return explicitMatches.slice(0, limit);
  }

  const remaining = SAMPLE_PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      !explicitMatches.some((matched) => matched.id === item.id) &&
      (item.category === product.category || item.brand === product.brand)
  );

  return [...explicitMatches, ...remaining].slice(0, limit);
}
