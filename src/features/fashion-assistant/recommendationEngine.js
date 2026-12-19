import { doesProductMatchColor, extractPreferences, isProductInStock } from './assistantUtils';

const CLOTHING_TYPES = new Set(['top', 'bottom', 'dress', 'complete_set']);

function matchesGender(product, gender) {
  if (!gender) return true;
  if (gender === 'Kids') {
    return product.gender === 'Kids' || product.category === 'kids';
  }
  return product.gender === gender || product.gender === 'Unisex';
}

function matchesCategoryAndTypes(product, prefs) {
  const { subCategories = [], productTypes = [], categoryGroup } = prefs;

  if (subCategories.length > 0) {
    const subMatch = subCategories.includes(product.subCategory);
    if (subMatch) return true;
    // Allow fallback to matching exact productType if user asked broadly + footwear
    if (productTypes.includes('footwear') && product.productType === 'footwear') {
      return true;
    }
    return false;
  }

  if (productTypes.length > 0) {
    return productTypes.includes(product.productType);
  }

  if (categoryGroup === 'clothing') {
    return CLOTHING_TYPES.has(product.productType);
  }
  if (categoryGroup === 'footwear') {
    return product.productType === 'footwear';
  }
  if (categoryGroup === 'accessories') {
    return product.productType === 'accessory';
  }
  if (categoryGroup === 'beauty') {
    return product.category === 'beauty' || product.productType === 'beauty';
  }
  if (categoryGroup === 'home-kitchen') {
    return product.category === 'home-kitchen' || product.productType === 'home';
  }

  return true;
}

function scoreProduct(product, prefs) {
  let score = 0;
  const rawLower = String(prefs.rawQuery || '').toLowerCase();

  if (prefs.gender) {
    if (product.gender === prefs.gender) score += 25;
    else if (product.gender === 'Unisex') score += 12;
  }

  if (prefs.occasion) {
    if (product.occasion === prefs.occasion) score += 30;
    else if (
      (prefs.occasion === 'weekend' && product.occasion === 'everyday') ||
      (prefs.occasion === 'everyday' && product.occasion === 'weekend')
    ) {
      score += 18;
    }
  }

  if (prefs.style) {
    if (product.style === prefs.style) score += 22;
    else if (prefs.style === 'formal' && product.style === 'smart-casual') score += 14;
    else if (prefs.style === 'casual' && product.style === 'athleisure') score += 12;
  }

  if (prefs.colors?.length > 0) {
    if (prefs.colors.some((c) => doesProductMatchColor(product, c))) score += 24;
  }

  // Keyword affinity against title, subCategory & description
  const tokens = rawLower
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['for', 'the', 'and', 'with', 'under', 'show', 'need', 'want', 'suggest'].includes(w));
  const searchable = `${product.brand} ${product.title} ${product.subCategory} ${product.description}`.toLowerCase();
  for (const token of tokens) {
    if (searchable.includes(token)) {
      score += 8;
    }
  }

  // Prioritize ratings & popularity within budget
  score += Number(product.rating || 4) * 3;
  score += Number(product.popularityScore || 50) * 0.1;

  return score;
}

/**
 * Builds complete, rule-safe outfits from matching in-stock catalog items:
 * - complete_set -> no duplicate top/bottom added
 * - dress -> no extra top/bottom/dress added; pairs footwear or accessory only
 * - top -> pairs compatible bottom (+ optional footwear if requested or within budget)
 */
function composeOutfits(inStockProducts, prefs) {
  const candidates = inStockProducts.filter((product) => {
    if (!CLOTHING_TYPES.has(product.productType) && product.productType !== 'footwear' && product.productType !== 'accessory') {
      return false;
    }
    if (!matchesGender(product, prefs.gender)) return false;
    if (prefs.budgetMax !== null && product.price > prefs.budgetMax) return false;
    if (prefs.colors?.length > 0) {
      // At least primary clothing pieces must honour colour preference if specified
      const clothingColorMatch = prefs.colors.some((c) => doesProductMatchColor(product, c));
      if (CLOTHING_TYPES.has(product.productType) && !clothingColorMatch) return false;
    }
    return true;
  });

  const scored = [...candidates]
    .map((p) => ({ product: p, score: scoreProduct(p, prefs) }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product);

  const outfits = [];
  const usedComboKeys = new Set();

  const anchors = scored.filter((p) =>
    ['top', 'dress', 'complete_set'].includes(p.productType)
  );

  for (const anchor of anchors) {
    if (outfits.length >= 2) break;

    const pieces = [anchor];
    let runningTotal = anchor.price;
    const budgetCap = prefs.budgetMax;

    const isCompatibleGender = (other) => {
      if (anchor.gender === 'Kids') return other.gender === 'Kids';
      return other.gender === anchor.gender || other.gender === 'Unisex';
    };

    if (anchor.productType === 'top') {
      // Find compatible bottom (never another top!)
      const matchingBottom = scored.find(
        (candidate) =>
          candidate.id !== anchor.id &&
          candidate.productType === 'bottom' &&
          isCompatibleGender(candidate) &&
          (budgetCap === null || runningTotal + candidate.price <= budgetCap)
      );

      if (matchingBottom) {
        pieces.push(matchingBottom);
        runningTotal += matchingBottom.price;
      } else {
        continue; // Skip incomplete 2-piece when user asked for a full outfit under tight budget
      }
    }
    // Note: if anchor.productType === 'complete_set' or 'dress', never add extra top or bottom!

    const wantsFootwear =
      /\b(shoes|footwear|sneakers|heels)\b/i.test(prefs.rawQuery || '') ||
      pieces.length <= 2;

    if (wantsFootwear) {
      const matchingShoe = scored.find(
        (candidate) =>
          !pieces.some((p) => p.id === candidate.id) &&
          candidate.productType === 'footwear' &&
          isCompatibleGender(candidate) &&
          (budgetCap === null || runningTotal + candidate.price <= budgetCap)
      );
      if (matchingShoe) {
        pieces.push(matchingShoe);
        runningTotal += matchingShoe.price;
      }
    }

    // Require at least 2 items OR 1 complete_set/dress + accessory/footwear
    if (pieces.length === 1 && (anchor.productType === 'dress' || anchor.productType === 'complete_set')) {
      const matchingAcc = scored.find(
        (candidate) =>
          !pieces.some((p) => p.id === candidate.id) &&
          candidate.productType === 'accessory' &&
          isCompatibleGender(candidate) &&
          (budgetCap === null || runningTotal + candidate.price <= budgetCap)
      );
      if (matchingAcc) {
        pieces.push(matchingAcc);
        runningTotal += matchingAcc.price;
      }
    }

    const comboKey = pieces
      .map((p) => p.id)
      .sort()
      .join('|');
    if (usedComboKeys.has(comboKey)) continue;
    usedComboKeys.add(comboKey);

    // If user explicitly asked for shoes inside outfit, require at least one footwear piece if multi-piece
    if (/\bwith shoes\b/i.test(prefs.rawQuery || '') && !pieces.some((p) => p.productType === 'footwear')) {
      continue;
    }

    const labelParts = [
      anchor.gender !== 'Unisex' ? anchor.gender : null,
      prefs.occasion === 'work'
        ? 'Office Edit'
        : prefs.occasion === 'party'
        ? 'Party Look'
        : prefs.occasion === 'festive'
        ? 'Festive Edit'
        : 'Everyday Outfit',
    ].filter(Boolean);

    outfits.push({
      id: `outfit-${anchor.id}-${outfits.length + 1}`,
      title: `${labelParts.join(' · ')} (${pieces.map((p) => p.productType.replace('_', ' ')).join(' + ')})`,
      items: pieces,
      totalPrice: runningTotal,
      anchorType: anchor.productType,
    });
  }

  return outfits;
}

function buildFollowUpQuestion(prefs, products, outfits) {
  if (products.length === 0 && outfits.length === 0) {
    return 'Try increasing your budget or clearing your colour filter so I can broaden matches from our catalog.';
  }
  if (!prefs.gender && !['beauty', 'home-kitchen'].includes(prefs.categoryGroup)) {
    return 'Would you like me to narrow these down for Men, Women, or Kids—or filter by a colour or budget?';
  }
  if (prefs.budgetMax === null) {
    return 'Let me know if you have a maximum budget (for example, "under ₹2000") or preferred colour.';
  }
  return 'You can refine anytime—for example, "Only black colour" or "Under ₹1500".';
}

export function recommendFromCatalog(allProducts, queryText, previousPrefs = {}) {
  const prefs = extractPreferences(queryText, previousPrefs);

  if (prefs.isReset) {
    return {
      preferences: prefs,
      products: [],
      outfits: [],
      followUpQuestion: 'Preferences cleared! Tell me what you are shopping for—gender, occasion, colour, or budget.',
      replySummary: 'I have cleared your previous filters. What style or outfit are you looking for next?',
    };
  }

  const inStock = (allProducts || []).filter(isProductInStock);

  // Exclude shopping domains if user asked specifically for fashion unless requested
  const basePool = inStock.filter((product) => {
    if (!prefs.categoryGroup && ['beauty', 'home'].includes(product.productType)) {
      return false;
    }
    if (!matchesGender(product, prefs.gender)) return false;
    if (!matchesCategoryAndTypes(product, prefs)) return false;
    if (prefs.budgetMax !== null && product.price > prefs.budgetMax) return false;
    if (prefs.colors?.length > 0 && !prefs.colors.some((c) => doesProductMatchColor(product, c))) {
      return false;
    }
    return true;
  });

  const rankedProducts = basePool
    .map((product) => ({ product, score: scoreProduct(product, prefs) }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product);

  const uniqueProducts = [];
  const seenIds = new Set();
  for (const item of rankedProducts) {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      uniqueProducts.push(item);
    }
    if (uniqueProducts.length >= 6) break;
  }

  const outfits = prefs.wantsCompleteOutfit ? composeOutfits(inStock, prefs) : [];

  const followUpQuestion = buildFollowUpQuestion(prefs, uniqueProducts, outfits);

  let replySummary = '';
  if (uniqueProducts.length === 0 && outfits.length === 0) {
    replySummary =
      'I could not find any in-stock catalog items matching all of those criteria together.';
  } else if (outfits.length > 0) {
    replySummary = `Here ${outfits.length === 1 ? 'is a complete outfit combination' : 'are complete outfit combinations'} and matching picks from our catalog${prefs.budgetMax ? ` under ₹${prefs.budgetMax}` : ''}:`;
  } else {
    replySummary = `Here ${uniqueProducts.length === 1 ? 'is a matching pick' : `are ${uniqueProducts.length} top matches`} from our catalog${prefs.budgetMax ? ` under ₹${prefs.budgetMax}` : ''}:`;
  }

  return {
    preferences: prefs,
    products: uniqueProducts,
    outfits,
    followUpQuestion,
    replySummary,
  };
}
