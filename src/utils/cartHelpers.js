export function getDefaultValidVariant(product) {
  if (!product) {
    return { valid: false, reason: 'Product unavailable in catalog', size: null, color: null, maxStock: 0 };
  }

  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const validSize = sizes.find((size) => (product.sizeStock?.[size] ?? 0) > 0) || null;

  if (!validSize) {
    return {
      valid: false,
      reason: `${product.title} is currently out of stock in all sizes`,
      size: null,
      color: product.colors?.[0]?.name || null,
      maxStock: 0,
    };
  }

  const maxStock = product.sizeStock?.[validSize] ?? 1;
  const defaultColor = product.colors?.[0]?.name || null;

  return {
    valid: true,
    reason: null,
    size: validSize,
    color: defaultColor,
    maxStock,
  };
}

export function buildCartPayload(product, variant) {
  return {
    productId: product.id,
    slug: product.slug,
    brand: product.brand,
    title: product.title,
    image: product.images?.[0] || '',
    price: product.price,
    mrp: product.mrp,
    size: variant.size,
    color: variant.color,
    quantity: 1,
    maxStock: variant.maxStock,
  };
}
