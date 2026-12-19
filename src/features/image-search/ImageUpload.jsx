import { useRef, useState } from 'react';
import { ImagePlus, UploadCloud } from 'lucide-react';
import { validateImageFile } from './imageFeatureExtractor';

export default function ImageUpload({ onFileSelected, onValidationError, compact = false }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      onValidationError?.(error);
      return;
    }
    onValidationError?.('');
    onFileSelected?.(file);
  };

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    handleFile(file);
    // Reset input so re-selecting the same file still fires onChange
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    handleFile(file);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-md border-2 border-dashed transition-colors ${
        isDragging
          ? 'border-[#2c4152] bg-slate-50'
          : 'border-slate-300 bg-[#f8f9fa] hover:border-slate-400'
      } ${compact ? 'p-4' : 'p-6 sm:p-8'} text-center`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        aria-label="Upload product image"
        className="sr-only"
      />

      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
        <UploadCloud className="h-6 w-6" />
      </span>

      <p className="mt-3 text-sm font-semibold text-[#2c4152]">
        Drag &amp; drop an outfit or clothing photo here
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Supports JPG, JPEG, PNG, and WEBP up to 5 MB
      </p>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-4 inline-flex items-center gap-2 rounded-sm border border-[#2c4152] bg-white px-4 py-2 text-xs font-semibold text-[#2c4152] transition-colors hover:bg-[#2c4152] hover:text-white cursor-pointer"
      >
        <ImagePlus className="h-4 w-4" />
        Choose Image
      </button>
    </div>
  );
}
