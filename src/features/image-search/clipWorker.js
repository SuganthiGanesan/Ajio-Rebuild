import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';

const MODEL_ID = 'Xenova/clip-vit-base-patch32';
const DTYPE = 'q8';

env.allowLocalModels = false;
env.useBrowserCache = true;

let processorPromise = null;
let modelPromise = null;

async function getClipComponents(onProgress) {
  if (!processorPromise) {
    processorPromise = AutoProcessor.from_pretrained(MODEL_ID, {
      progress_callback: (info) => {
        if (info?.status === 'progress' && typeof info.progress === 'number') {
          onProgress?.(`Loading CLIP processor (${Math.round(info.progress)}%)...`);
        }
      },
    });
  }

  if (!modelPromise) {
    modelPromise = CLIPVisionModelWithProjection.from_pretrained(MODEL_ID, {
      dtype: DTYPE,
      progress_callback: (info) => {
        if (info?.status === 'progress' && typeof info.progress === 'number') {
          onProgress?.(`Loading CLIP vision model (${Math.round(info.progress)}%)...`);
        }
      },
    });
  }

  const [processor, visionModel] = await Promise.all([processorPromise, modelPromise]);
  return { processor, visionModel };
}

function l2Normalize(vec) {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq) || 1;
  return Array.from(vec, (v) => v / norm);
}

async function loadRawImage(source) {
  if (typeof source === 'string' && source.startsWith('data:')) {
    const res = await fetch(source);
    const blob = await res.blob();
    return RawImage.fromBlob(blob);
  }
  return RawImage.fromURL(source);
}

self.addEventListener('message', async (event) => {
  const { id, type, payload } = event.data || {};
  if (type !== 'EMBED_IMAGES') return;

  const notifyProgress = (message) => {
    self.postMessage({ id, type: 'PROGRESS', message });
  };

  try {
    notifyProgress('Initializing CLIP (ViT-B/32) visual model...');
    const { processor, visionModel } = await getClipComponents(notifyProgress);

    const items = Array.isArray(payload?.items) ? payload.items : [];
    const results = [];

    for (let i = 0; i < items.length; i++) {
      const entry = items[i];
      if (!entry?.source) {
        results.push({ key: entry?.key, vector: null, error: 'Missing image source' });
        continue;
      }

      if (items.length === 1) {
        notifyProgress('Generating 512-dim CLIP visual embedding...');
      } else if (i % 4 === 0) {
        notifyProgress(`Embedding catalogue images (${i + 1}/${items.length})...`);
      }

      try {
        const img = await loadRawImage(entry.source);
        const inputs = await processor(img);
        const { image_embeds } = await visionModel(inputs);
        results.push({
          key: entry.key,
          vector: l2Normalize(image_embeds.data),
          error: null,
        });
      } catch (err) {
        results.push({
          key: entry.key,
          vector: null,
          error: err?.message || 'Failed to decode image',
        });
      }
    }

    self.postMessage({ id, type: 'RESULT', results });
  } catch (err) {
    // Allow retry if initial model load fails transiently
    processorPromise = null;
    modelPromise = null;
    self.postMessage({
      id,
      type: 'ERROR',
      error: err?.message || 'CLIP visual embedding model failed to initialize.',
    });
  }
});
