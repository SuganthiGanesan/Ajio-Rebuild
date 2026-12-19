const COLOR_SYNONYMS = {
  black: ['black', 'charcoal', 'jet black'],
  white: ['white', 'chalk', 'crisp', 'ivory'],
  blue: ['blue', 'navy', 'indigo', 'powder blue'],
  navy: ['navy', 'midnight navy', 'navy slate'],
  green: ['green', 'emerald', 'sage', 'olive', 'teal'],
  brown: ['brown', 'espresso', 'tan', 'cognac'],
  beige: ['beige', 'sand', 'warm sand', 'cream'],
  pink: ['pink', 'rose', 'champagne rose'],
  gold: ['gold', 'antique gold', 'rose gold'],
  rust: ['rust', 'orange', 'burnt rust', 'terracotta'],
  grey: ['grey', 'gray', 'slate'],
  yellow: ['yellow', 'mustard'],
};

const REFINEMENT_CUES = [
  'only',
  'just ',
  'make it',
  'refine',
  'filter',
  'instead',
  'cheaper',
  'lower budget',
  'show only',
  'same in',
  'change to',
  'what about',
  'how about',
];

const RESET_CUES = ['reset', 'start over', 'clear filters', 'clear preferences', 'new search'];

export function isProductInStock(product) {
  if (!product) return false;
  if (!product.sizeStock || typeof product.sizeStock !== 'object') return false;
  return Object.values(product.sizeStock).some((qty) => Number(qty) > 0);
}

export function getProductColorNames(product) {
  return (product?.colors || []).map((c) => String(c.name || '').toLowerCase());
}

export function doesProductMatchColor(product, requestedColorKey) {
  const colorTerms = COLOR_SYNONYMS[requestedColorKey] || [requestedColorKey];
  const productColors = getProductColorNames(product);
  const titleLower = String(product?.title || '').toLowerCase();

  return colorTerms.some(
    (term) =>
      productColors.some((pc) => pc.includes(term)) ||
      titleLower.includes(term)
  );
}

function parseBudget(text) {
  // Matches: "under ₹2000", "under 2,000", "below 1500", "within rs 3000", "budget 1500", "max 2000"
  const upperMatch = text.match(
    /(?:under|below|less than|within|up to|upto|max(?:imum)?|budget(?:\s+of)?|around)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i
  );
  if (upperMatch) {
    const num = Number(upperMatch[1].replace(/,/g, ''));
    if (Number.isFinite(num) && num > 0) return num;
  }

  // Also check standalone "₹1500" / "rs 1500"
  const currencyMatch = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i);
  if (currencyMatch) {
    const num = Number(currencyMatch[1].replace(/,/g, ''));
    if (Number.isFinite(num) && num > 0) return num;
  }

  return null;
}

function detectColors(text) {
  const found = [];
  for (const [key, terms] of Object.entries(COLOR_SYNONYMS)) {
    const matched =
      new RegExp(`\\b${key}\\b`, 'i').test(text) ||
      terms.some((term) => new RegExp(`\\b${term}\\b`, 'i').test(text));
    if (matched) {
      found.push(key);
    }
  }
  return [...new Set(found)];
}

function detectGender(text) {
  if (/\b(kids|kid|child|children|toddler|boys|girls|infant)\b/i.test(text)) {
    return 'Kids';
  }
  if (/\b(women|womens|woman|ladies|female|her|bridal)\b/i.test(text)) {
    return 'Women';
  }
  if (/\b(men|mens|man|male|guys|him|gentleman)\b/i.test(text)) {
    return 'Men';
  }
  if (/\b(heels|handbag|handbags)\b/i.test(text)) {
    return 'Women';
  }
  return null;
}

function detectOccasion(text) {
  if (/\b(office|work|workwear|corporate|meeting|interview|formal)\b/i.test(text)) {
    return 'work';
  }
  if (/\b(party|cocktail|night out|evening|date night|club)\b/i.test(text)) {
    return 'party';
  }
  if (/\b(wedding|festive|festival|diwali|sangeet|ethnic|traditional|puja|celebration)\b/i.test(text)) {
    return 'festive';
  }
  if (/\b(college|campus|weekend|brunch|hangout|travel|casual)\b/i.test(text)) {
    return 'weekend';
  }
  if (/\b(sports|gym|workout|running|training|comfortable|comfort|everyday|daily)\b/i.test(text)) {
    return 'everyday';
  }
  return null;
}

function detectStyle(text) {
  if (/\b(traditional|ethnic|indian|kurta|festive)\b/i.test(text)) return 'ethnic';
  if (/\b(formal|corporate|office|tailored)\b/i.test(text)) return 'formal';
  if (/\b(minimal|smart casual|smart-casual|clean)\b/i.test(text)) return 'smart-casual';
  if (/\b(sports|gym|athletic|athleisure|running|workout|jogger)\b/i.test(text)) return 'athleisure';
  if (/\b(evening|party|glam|cocktail)\b/i.test(text)) return 'evening';
  if (/\b(casual|streetwear|relaxed|comfortable|college|weekend)\b/i.test(text)) return 'casual';
  return null;
}

function detectCategoryAndTypes(text) {
  const productTypes = [];
  const subCategories = [];
  let categoryGroup = null;

  if (/\b(dress|dresses|midi|maxi|gown)\b/i.test(text)) {
    productTypes.push('dress');
    subCategories.push('dresses', 'girls-dresses');
    categoryGroup = 'clothing';
  }
  if (/\b(shirt|shirts|top|tops|blouse|tshirt|t-shirt|t-shirts|tee|tees|kurta|kurtas|jacket|jackets|hoodie|sweatshirt)\b/i.test(text)) {
    productTypes.push('top');
    if (/\b(shirt|shirts)\b/i.test(text)) subCategories.push('shirts', 'boys-shirts');
    if (/\b(tshirt|t-shirt|t-shirts|tee|tees)\b/i.test(text)) subCategories.push('tshirts', 'boys-tshirts');
    if (/\b(kurta|kurtas)\b/i.test(text)) subCategories.push('kurtas');
    if (/\b(jacket|jackets)\b/i.test(text)) subCategories.push('jackets');
    if (/\b(hoodie|sweatshirt)\b/i.test(text)) subCategories.push('sweatshirts');
    if (/\b(top|tops|blouse)\b/i.test(text)) subCategories.push('tops');
    categoryGroup = 'clothing';
  }
  if (/\b(jeans|trousers|pants|chinos|bottom|bottoms)\b/i.test(text)) {
    productTypes.push('bottom');
    if (/\bjeans\b/i.test(text)) subCategories.push('jeans');
    if (/\b(trousers|pants|chinos)\b/i.test(text)) subCategories.push('trousers');
    categoryGroup = 'clothing';
  }
  if (/\b(co-ord|coord|suit set|complete set|romper)\b/i.test(text)) {
    productTypes.push('complete_set');
    categoryGroup = 'clothing';
  }
  if (/\b(shoe|shoes|sneakers|heels|footwear|sandals|boots)\b/i.test(text)) {
    productTypes.push('footwear');
    if (/\bsneakers\b/i.test(text)) subCategories.push('sneakers', 'kids-sneakers');
    if (/\bheels\b/i.test(text)) subCategories.push('heels');
    if (/\b(sports shoes|running shoes|sports)\b/i.test(text)) subCategories.push('sports-shoes');
    if (!categoryGroup) categoryGroup = 'footwear';
  }
  if (/\b(watch|watches|bag|bags|handbag|wallet|eyewear|sunglasses|jewellery|jewelry|accessory|accessories)\b/i.test(text)) {
    productTypes.push('accessory');
    if (!categoryGroup) categoryGroup = 'accessories';
  }
  if (/\b(beauty|skincare|serum|sunscreen|lip|lipstick|perfume|fragrance|cleanser|haircare|grooming)\b/i.test(text)) {
    productTypes.push('beauty');
    categoryGroup = 'beauty';
  }
  if (/\b(home|kitchen|cushion|dinnerware|bedsheet|rug|lamp|curtain|planter|bath)\b/i.test(text)) {
    productTypes.push('home');
    categoryGroup = 'home-kitchen';
  }

  if (!categoryGroup && /\b(clothing|clothes|apparel|wear|outfit|outfits)\b/i.test(text)) {
    categoryGroup = 'clothing';
  }

  return {
    categoryGroup,
    productTypes: [...new Set(productTypes)],
    subCategories: [...new Set(subCategories)],
  };
}

export function extractPreferences(queryText, previousPreferences = {}) {
  const raw = String(queryText || '').trim();
  const lower = raw.toLowerCase();

  if (RESET_CUES.some((cue) => lower.includes(cue))) {
    return {
      gender: null,
      occasion: null,
      style: null,
      budgetMax: null,
      colors: [],
      categoryGroup: null,
      productTypes: [],
      subCategories: [],
      wantsCompleteOutfit: false,
      isReset: true,
      rawQuery: raw,
    };
  }

  const parsedBudget = parseBudget(lower);
  const parsedColors = detectColors(lower);
  const parsedGender = detectGender(lower);
  const parsedOccasion = detectOccasion(lower);
  const parsedStyle = detectStyle(lower);
  const { categoryGroup, productTypes, subCategories } = detectCategoryAndTypes(lower);

  const wantsCompleteOutfit =
    /\b(complete outfit|full outfit|outfit with shoes|complete look|suggest a .* outfit|party outfit|office outfit|casual outfit|college outfit)\b/i.test(
      lower
    ) || (/\boutfit\b/i.test(lower) && productTypes.length === 0);

  // Determine whether this message refines previous preferences or starts a fresh topic
  const looksLikeRefinement =
    REFINEMENT_CUES.some((cue) => lower.includes(cue)) ||
    lower.split(/\s+/).length <= 4 ||
    (!parsedGender && !parsedOccasion && productTypes.length === 0 && (parsedColors.length > 0 || parsedBudget !== null));

  const base = looksLikeRefinement ? previousPreferences || {} : {};

  // Allow replacing productTypes only if the new prompt specifies a distinct product type
  const mergedProductTypes =
    productTypes.length > 0 ? productTypes : base.productTypes || [];
  const mergedSubCategories =
    subCategories.length > 0
      ? subCategories
      : productTypes.length > 0
      ? []
      : base.subCategories || [];

  return {
    gender: parsedGender || base.gender || null,
    occasion: parsedOccasion || base.occasion || null,
    style: parsedStyle || base.style || null,
    budgetMax: parsedBudget !== null ? parsedBudget : base.budgetMax ?? null,
    colors: parsedColors.length > 0 ? parsedColors : base.colors || [],
    categoryGroup: categoryGroup || base.categoryGroup || null,
    productTypes: mergedProductTypes,
    subCategories: mergedSubCategories,
    wantsCompleteOutfit: wantsCompleteOutfit || (looksLikeRefinement && Boolean(base.wantsCompleteOutfit) && productTypes.length === 0),
    isReset: false,
    rawQuery: raw,
  };
}

export function summarizeActivePreferences(prefs) {
  const chips = [];
  if (prefs?.gender) chips.push({ key: 'gender', label: prefs.gender });
  if (prefs?.occasion) {
    const labelMap = {
      work: 'Office / Work',
      party: 'Party',
      festive: 'Festive / Wedding',
      weekend: 'Casual / College',
      everyday: 'Everyday / Comfort',
    };
    chips.push({ key: 'occasion', label: labelMap[prefs.occasion] || prefs.occasion });
  }
  if (prefs?.categoryGroup) chips.push({ key: 'categoryGroup', label: prefs.categoryGroup });
  if (prefs?.budgetMax) chips.push({ key: 'budgetMax', label: `Under ₹${prefs.budgetMax}` });
  if (prefs?.colors?.length > 0) {
    chips.push({ key: 'colors', label: `Colour: ${prefs.colors.join(', ')}` });
  }
  return chips;
}
