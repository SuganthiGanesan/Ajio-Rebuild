const RUNTIME_CACHE_KEY = 'ajio_clip_runtime_cache_v1';

let workerInstance = null;
let requestCounter = 0;
const pendingRequests = new Map();
const inMemoryVectorCache = new Map();

function loadRuntimeCacheFromStorage() {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(RUNTIME_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [k, vec] of Object.entries(parsed)) {
        if (Array.isArray(vec) && vec.length > 0) {
          inMemoryVectorCache.set(k, vec);
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

function saveRuntimeCacheEntry(cacheKey, vector) {
  inMemoryVectorCache.set(cacheKey, vector);
  if (typeof window === 'undefined') return;
  try {
    const obj = Object.fromEntries(inMemoryVectorCache.entries());
    localStorage.setItem(RUNTIME_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore storage quota errors
  }
}

loadRuntimeCacheFromStorage();

function getWorker() {
  if (typeof Worker === 'undefined') {
    throw new Error('Web Workers are unavailable in this environment.');
  }
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./clipWorker.js', import.meta.url), {
      type: 'module',
    });
    workerInstance.addEventListener('message', (event) => {
      const { id, type, message, results, error } = event.data || {};
      const entry = pendingRequests.get(id);
      if (!entry) return;

      if (type === 'PROGRESS') {
        entry.onProgress?.(message);
      } else if (type === 'RESULT') {
        clearTimeout(entry.timer);
        pendingRequests.delete(id);
        entry.resolve(results);
      } else if (type === 'ERROR') {
        clearTimeout(entry.timer);
        pendingRequests.delete(id);
        entry.reject(new Error(error || 'CLIP worker execution failed.'));
      }
    });
    workerInstance.addEventListener('error', (err) => {
      for (const [, entry] of pendingRequests.entries()) {
        clearTimeout(entry.timer);
        entry.reject(new Error(err?.message || 'CLIP Web Worker crashed.'));
      }
      pendingRequests.clear();
      workerInstance = null;
    });
  }
  return workerInstance;
}

export function getCachedRuntimeVector(cacheKey) {
  return inMemoryVectorCache.get(cacheKey) || null;
}

export function embedImagesInWorker(items, { onProgress, timeoutMs = 90000 } = {}) {
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = getWorker();
    } catch (err) {
      reject(err);
      return;
    }

    const id = ++requestCounter;
    const timer = setTimeout(() => {
      pendingRequests.delete(id);
      reject(
        new Error(
          'CLIP visual model initialization timed out. Check network access to download model weights.'
        )
      );
    }, timeoutMs);

    pendingRequests.set(id, { resolve, reject, onProgress, timer });
    worker.postMessage({
      id,
      type: 'EMBED_IMAGES',
      payload: { items },
    });
  });
}

export async function embedSingleImage(source, options = {}) {
  const [res] = await embedImagesInWorker([{ key: 'query', source }], options);
  if (!res || !res.vector) {
    throw new Error(res?.error || 'Could not compute CLIP embedding for this image.');
  }
  return res.vector;
}

export async function embedUncachedProducts(products, options = {}) {
  const uncached = [];
  for (const product of products) {
    const url = product.images?.[0];
    if (!url) continue;
    const cacheKey = `${product.id}::${url}`;
    if (!getCachedRuntimeVector(cacheKey)) {
      uncached.push({ key: cacheKey, productId: product.id, source: url });
    }
  }

  if (uncached.length === 0) return new Map();

  const results = await embedImagesInWorker(
    uncached.map(({ key, source }) => ({ key, source })),
    options
  );

  const newlyCached = new Map();
  for (const item of results) {
    if (item?.vector) {
      saveRuntimeCacheEntry(item.key, item.vector);
      newlyCached.set(item.key, item.vector);
    }
  }
  return newlyCached;
}
