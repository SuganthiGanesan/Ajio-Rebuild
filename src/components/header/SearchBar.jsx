import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Camera, Search, X } from 'lucide-react';
import { setSearchQuery } from '../../redux/slices/uiSlice';
import { openImageSearchModal } from '../../features/image-search/imageSearchSlice';

export default function SearchBar({ className = '', onAfterSubmit }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const globalQuery = useSelector((state) => state.ui.searchQuery);
  const [inputValue, setInputValue] = useState(globalQuery);

  useEffect(() => {
    setInputValue(globalQuery);
  }, [globalQuery]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    dispatch(setSearchQuery(trimmed));
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
    onAfterSubmit?.();
  };

  const handleClear = () => {
    setInputValue('');
    dispatch(setSearchQuery(''));
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search store catalog"
      className={`relative flex items-center ${className}`}
    >
      <input
        type="search"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search AJIO"
        aria-label="Search AJIO"
        className="w-full rounded-full border border-slate-300 bg-[#fffcf5] py-2 pl-4 pr-22 text-xs sm:text-sm text-[#2c4152] placeholder:text-slate-500 transition-colors focus:border-[#2c4152] focus:bg-white focus:outline-none"
      />
      {inputValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search query"
          className="absolute right-16 inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:text-[#2c4152] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={() => dispatch(openImageSearchModal())}
        aria-label="Search by image"
        title="Search by Image"
        className="absolute right-9 inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#2c4152] cursor-pointer"
      >
        <Camera className="h-4 w-4" />
      </button>
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:text-[#2c4152] cursor-pointer"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}
