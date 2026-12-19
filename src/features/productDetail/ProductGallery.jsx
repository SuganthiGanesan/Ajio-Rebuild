import { useState } from 'react';

export default function ProductGallery({ images = [], title, discountPercent = 0 }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedIndices, setFailedIndices] = useState({});

  const activeImage = images[selectedIndex] || images[0];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
          {images.map((src, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View product image ${idx + 1}`}
                aria-pressed={isSelected}
                className={`relative aspect-[3/4] w-16 sm:w-full overflow-hidden rounded-sm border-2 bg-slate-100 cursor-pointer transition-colors ${
                  isSelected ? 'border-[#2c4152]' : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                {!failedIndices[idx] ? (
                  <img
                    src={src}
                    alt={`${title} view ${idx + 1}`}
                    onError={() => setFailedIndices((prev) => ({ ...prev, [idx]: true }))}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                    Img {idx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Image */}
      <div className="relative flex-1 aspect-[3/4] overflow-hidden rounded-md border border-slate-200 bg-slate-100">
        {activeImage && !failedIndices[selectedIndex] ? (
          <img
            src={activeImage}
            alt={title}
            onError={() => setFailedIndices((prev) => ({ ...prev, [selectedIndex]: true }))}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-100 text-sm font-semibold text-[#2c4152]">
            {title}
          </div>
        )}

        {discountPercent > 0 && (
          <span className="absolute left-3 top-3 rounded-sm bg-[#2c4152] px-2.5 py-1 text-xs font-bold tracking-wider text-white">
            {discountPercent}% OFF
          </span>
        )}
      </div>
    </div>
  );
}
