export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export function validateImageFile(file) {
  if (!file) {
    return 'Please select an image file to search.';
  }

  const mimeOk = ALLOWED_MIME_TYPES.has(String(file.type || '').toLowerCase());
  const extOk = ALLOWED_EXTENSIONS.test(String(file.name || ''));

  if (!mimeOk && !extOk) {
    return 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.';
  }

  if (file.type && !mimeOk) {
    return 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.';
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return 'File size exceeds the 5 MB maximum limit. Please choose a smaller image.';
  }

  if (file.size <= 0) {
    return 'The selected file is empty or unreadable.';
  }

  return '';
}

export function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return { r, g, b };
  }
  if (clean.length !== 6) return { r: 44, g: 65, b: 82 };
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 44, g: 65, b: 82 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`.toUpperCase();
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h /= 6;

  return { h: h * 360, s, l };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read the uploaded image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    img.src = src;
  });
}

/**
 * Extracts genuine client-side visual features from an image file using HTML5 Canvas:
 * - Average & dominant RGB palette (center-weighted foreground crop + quantized grid)
 * - Luminance, saturation, hue
 * - Aspect ratio & contrast spread
 */
export async function extractImageFeatures(file) {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(dataUrl);

  const width = img.naturalWidth || img.width || 1;
  const height = img.naturalHeight || img.height || 1;
  const aspectRatio = Number((width / height).toFixed(3));

  const sampleSize = 48;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }

  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let totalWeight = 0;
  const buckets = new Map();

  for (let y = 0; y < sampleSize; y++) {
    for (let x = 0; x < sampleSize; x++) {
      const idx = (y * sampleSize + x) * 4;
      const alpha = data[idx + 3];
      if (alpha < 40) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Center pixels receive 2x weight to focus on the garment subject over outer background
      const inCenter =
        x >= sampleSize * 0.2 &&
        x <= sampleSize * 0.8 &&
        y >= sampleSize * 0.15 &&
        y <= sampleSize * 0.85;
      const weight = inCenter ? 2 : 1;

      sumR += r * weight;
      sumG += g * weight;
      sumB += b * weight;
      totalWeight += weight;

      // Quantize into 32-step colour bins for dominant palette detection
      const qr = Math.round(r / 32) * 32;
      const qg = Math.round(g / 32) * 32;
      const qb = Math.round(b / 32) * 32;
      const binKey = `${qr},${qg},${qb}`;
      const existing = buckets.get(binKey) || { rSum: 0, gSum: 0, bSum: 0, count: 0 };
      existing.rSum += r * weight;
      existing.gSum += g * weight;
      existing.bSum += b * weight;
      existing.count += weight;
      buckets.set(binKey, existing);
    }
  }

  if (totalWeight === 0) {
    throw new Error('Uploaded image appears fully transparent or empty.');
  }

  const avgRgb = {
    r: Math.round(sumR / totalWeight),
    g: Math.round(sumG / totalWeight),
    b: Math.round(sumB / totalWeight),
  };

  const sortedPalette = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map((bucket) => ({
      r: Math.round(bucket.rSum / bucket.count),
      g: Math.round(bucket.gSum / bucket.count),
      b: Math.round(bucket.bSum / bucket.count),
    }));

  const dominantRgb = sortedPalette[0] || avgRgb;
  const hsl = rgbToHsl(dominantRgb.r, dominantRgb.g, dominantRgb.b);

  return {
    uploadedImage: {
      dataUrl,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      width,
      height,
    },
    features: {
      dominantRgb,
      dominantHex: rgbToHex(dominantRgb.r, dominantRgb.g, dominantRgb.b),
      avgRgb,
      paletteRgb: sortedPalette,
      paletteHexes: sortedPalette.map((c) => rgbToHex(c.r, c.g, c.b)),
      hue: Math.round(hsl.h),
      saturation: Number(hsl.s.toFixed(3)),
      luminance: Number(hsl.l.toFixed(3)),
      aspectRatio,
    },
  };
}
