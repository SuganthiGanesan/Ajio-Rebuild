import fs from 'node:fs';
import path from 'node:path';
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from '@huggingface/transformers';

const MODEL_ID = 'Xenova/clip-vit-base-patch32';
const DTYPE = 'q8';

const productsPath = path.resolve('src/data/products.js');
const outputPath = path.resolve('src/data/catalogClipEmbeddings.json');

const productsSrc = fs.readFileSync(productsPath, 'utf8');
const products = JSON.parse(
  productsSrc.replace(/^export const SAMPLE_PRODUCTS\s*=\s*/, '').replace(/;\s*$/, '')
);

console.log(`Loading ${MODEL_ID} (${DTYPE})...`);
const processor = await AutoProcessor.from_pretrained(MODEL_ID);
const visionModel = await CLIPVisionModelWithProjection.from_pretrained(MODEL_ID, {
  dtype: DTYPE,
});

function l2Normalize(vec) {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq) || 1;
  return Array.from(vec, (v) => Number((v / norm).toFixed(6)));
}

const embeddings = {};
const failures = [];

for (const product of products) {
  const imageUrl = product.images?.[0];
  if (!imageUrl) {
    failures.push({ id: product.id, reason: 'missing primary image URL' });
    continue;
  }

  try {
    const img = await RawImage.fromURL(imageUrl);
    const inputs = await processor(img);
    const { image_embeds } = await visionModel(inputs);
    embeddings[product.id] = {
      imageUrl,
      vector: l2Normalize(image_embeds.data),
    };
    process.stdout.write('.');
  } catch (err) {
    failures.push({ id: product.id, imageUrl, reason: err?.message || 'load failed' });
    process.stdout.write('x');
  }
}

console.log('\n');

const payload = {
  modelId: MODEL_ID,
  dtype: DTYPE,
  dimension: 512,
  generatedAt: new Date().toISOString(),
  count: Object.keys(embeddings).length,
  failedCount: failures.length,
  embeddings,
};

fs.writeFileSync(outputPath, JSON.stringify(payload), 'utf8');
console.log(
  `Saved ${payload.count} CLIP embeddings to src/data/catalogClipEmbeddings.json (${failures.length} failures).`
);
if (failures.length > 0) {
  console.log('Failures:', failures);
}
