import { useRef } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImagePreview({
  previewUrl,
  fileName,
  fileSize,
  dimensions,
  onReplaceFile,
  onRemove,
}) {
  const replaceInputRef = useRef(null);

  if (!previewUrl) return null;

  return (
    <div className="rounded-md border border-slate-200 bg-white p-3.5 sm:p-4">
      <input
        ref={replaceInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const nextFile = e.target.files?.[0];
          if (nextFile) onReplaceFile?.(nextFile);
          e.target.value = '';
        }}
        aria-label="Replace uploaded image"
        className="sr-only"
      />

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="h-36 w-28 shrink-0 overflow-hidden rounded-sm border border-slate-200 bg-slate-100">
          <img
            src={previewUrl}
            alt="Uploaded visual search preview"
            className="h-full w-full object-cover object-center"
          />
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#866528]">
            Selected Image
          </p>
          <p className="truncate text-sm font-semibold text-[#2c4152]">{fileName}</p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 text-[11px] text-slate-500">
            {fileSize > 0 && <span>Size: {formatBytes(fileSize)}</span>}
            {dimensions?.width && dimensions?.height && (
              <span>
                • {dimensions.width} × {dimensions.height} px
              </span>
            )}
          </div>

          <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-2">
            <button
              type="button"
              onClick={() => replaceInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#2c4152] hover:border-[#2c4152] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace Image
            </button>

            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:border-red-300 hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
