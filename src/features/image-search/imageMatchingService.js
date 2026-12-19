import catalogClipCache from '../../data/catalogClipEmbeddings.json' with { type: 'json' };
import {
  embedSingleImage,
  embedUncachedProducts,
  getCachedRuntimeVector,
} from './clipClient.js';

const IMAGE_SEARCH_PROXY_URL =
  (import.meta.env && import.meta.env.VITE_IMAGE_SEARCH_API_URL) || '';

export const CLIP_MODEL_ID = catalogClipCache?.modelId || 'Xenova/clip-vit-base-patch32';
const MIN_CLIP_COSINE_SCOPED = 0.45; // 45% genuine CLIP cosine floor within a single category
const MIN_CLIP_COSINE_ALL = 0.55; // Stricter floor when explicitly searching All Categories

export const VISUAL_SEARCH_CATEGORIES = [
  { id: 'footwear', label: 'Footwear', hint: 'Sneakers, sports shoes & heels' },
  { id: 'top', label: 'Tops', hint: 'Shirts, T-shirts, tops, kurtas & jackets' },
  { id: 'bottom', label: 'Bottoms', hint: 'Jeans, trousers & joggers' },
  { id: 'dress', label: 'Dresses', hint: 'Midi, wrap & casual dresses' },
  { id: 'complete_set', label: 'Complete Sets', hint: 'Co-ords, suit sets & rompers' },
  { id: 'accessory', label: 'Accessories', hint: 'Handbags, watches, eyewear & jewellery' },
  { id: 'beauty', label: 'Beauty', hint: 'Skincare, fragrances & makeup' },
  { id: 'home', label: 'Home & Kitchen', hint: 'Cushions, stoneware & decor' },
  { id: 'all', label: 'All Categories', hint: 'Broad visual match across store' },
];

const VALID_CATEGORY_IDS = new Set(VISUAL_SEARCH_CATEGORIES.map((c) => c.id));

export function isExternalVisionModelConfigured() {
  return Boolean(IMAGE_SEARCH_PROXY_URL);
}

export function getCategoryLabel(categoryId) {
  return (
    VISUAL_SEARCH_CATEGORIES.find((c) => c.id === categoryId)?.label ||
    'Selected Category'
  );
}

/**
 * Maps any catalogue product to one of the canonical visual-search categories
 * using productType first, then subCategory/category/title fallbacks.
 */
export function resolveProductCategory(product) {
  if (!product) return null;

  const pType = String(product.productType || '').toLowerCase();
  if (pType && VALID_CATEGORY_IDS.has(pType) && pType !== 'all') {
    return pType;
  }

  const cat = String(product.category || '').toLowerCase();
  if (cat === 'beauty') return 'beauty';
  if (cat === 'home-kitchen') return 'home';

  const sub = String(product.subCategory || '').toLowerCase();
  if (/(sneaker|heel|shoe|boot|sandal)/.test(sub)) return 'footwear';
  if (/(jean|trouser|bottom|jogger|pant)/.test(sub)) return 'bottom';
  if (/(dress)/.test(sub)) return 'dress';
  if (/(suit-set|coord-set|romper|ethnic)/.test(sub)) return 'complete_set';
  if (/(watch|bag|handbag|eyewear|jewellery)/.test(sub)) return 'accessory';
  if (/(shirt|top|tshirt|kurta|jacket|sweatshirt|winterwear)/.test(sub)) return 'top';

  const title = String(product.title || '').toLowerCase();
  if (/(shoe|sneaker|heel|sandal|loafer)/.test(title)) return 'footwear';
  if (/(jean|trouser|chino|jogger|pant)/.test(title)) return 'bottom';
  if (/(dress|gown|pinafore)/.test(title)) return 'dress';
  if (/(co-ord|suit set|kurta set|romper)/.test(title)) return 'complete_set';
  if (/(handbag|tote|watch|sunglass|earring|backpack)/.test(title)) return 'accessory';
  if (/(shirt|t-shirt|tee|top|kurta|jacket|blazer|sweater)/.test(title)) return 'top';

  return null;
}

/**
 * Stage A: Category identification.
 */
export async function identifyImageCategory({ selectedCategory }) {
  if (!selectedCategory || !VALID_CATEGORY_IDS.has(selectedCategory)) {
    return {
      resolved: false,
      source: 'unavailable',
      categoryId: null,
      categoryLabel: null,
      reason:
        'Please select the item category before searching so results stay within that category.',
    };
  }

  return {
    resolved: true,
    source: 'manual',
    categoryId: selectedCategory,
    categoryLabel: getCategoryLabel(selectedCategory),
  };
}

export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (!denom) return 0;
  return dot / denom;
}

function getStaticCatalogVector(product) {
  const entry = catalogClipCache?.embeddings?.[product.id];
  if (!entry || !Array.isArray(entry.vector)) return null;
  if (entry.imageUrl && entry.imageUrl !== product.images?.[0]) return null;
  return entry.vector;
}

function resolveProductVector(product) {
  const staticVec = getStaticCatalogVector(product);
  if (staticVec) return staticVec;
  const url = product.images?.[0];
  if (!url) return null;
  return getCachedRuntimeVector(`${product.id}::${url}`);
}

/**
 * Generates (when needed) a normalized 512-dim CLIP image embedding for the query
 * image and matches against cached CLIP embeddings of real product images.
 */
export async function runClipVisualMatching({
  queryDataUrl,
  existingQueryVector = null,
  allProducts,
  categoryId,
  ignoreThreshold = false,
  onProgress,
}) {
  if (!categoryId || !VALID_CATEGORY_IDS.has(categoryId)) {
    throw new Error('Please choose a product category before searching by image.');
  }

  const categoryPool = (allProducts || []).filter((product) => {
    if (!Array.isArray(product?.images) || product.images.length === 0) return false;
    return categoryId === 'all' || resolveProductCategory(product) === categoryId;
  });

  if (categoryPool.length === 0) {
    return {
      queryVector: existingQueryVector,
      matches: [],
      modelId: CLIP_MODEL_ID,
      skippedImageCount: 0,
    };
  }

  const queryVector =
    Array.isArray(existingQueryVector) && existingQueryVector.length > 0
      ? existingQueryVector
      : await embedSingleImage(queryDataUrl, { onProgress });

  // Lazily embed only products not present in static or runtime caches
  const missingProducts = categoryPool.filter((p) => !resolveProductVector(p));
  if (missingProducts.length > 0) {
    await embedUncachedProducts(missingProducts, { onProgress });
  }

  const minCosine = ignoreThreshold
    ? 0
    : categoryId === 'all'
    ? MIN_CLIP_COSINE_ALL
    : MIN_CLIP_COSINE_SCOPED;

  let skippedImageCount = 0;
  const scored = [];

  for (const product of categoryPool) {
    const prodVec = resolveProductVector(product);
    if (!prodVec) {
      skippedImageCount += 1;
      continue;
    }

    const cos = cosineSimilarity(queryVector, prodVec);
    if (cos < minCosine) continue;

    // Raw un-inflated cosine percentage [0..100]
    const similarityScore = Math.max(0, Math.min(100, Math.round(cos * 100)));

    scored.push({
      product,
      cosineSimilarity: Number(cos.toFixed(4)),
      similarityScore,
      resolvedCategory: resolveProductCategory(product),
    });
  }

  scored.sort((a, b) => {
    if (b.cosineSimilarity !== a.cosineSimilarity) {
      return b.cosineSimilarity - a.cosineSimilarity;
    }
    return (b.product.rating || 0) - (a.product.rating || 0);
  });

  return {
    queryVector,
    matches: scored.slice(0, 18),
    modelId: CLIP_MODEL_ID,
    skippedImageCount,
  };
}
