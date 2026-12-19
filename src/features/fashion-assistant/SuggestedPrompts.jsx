import { Sparkles } from 'lucide-react';

export default function SuggestedPrompts({ prompts = [], onSelect, disabled = false, label }) {
  if (!prompts || prompts.length === 0) return null;

  return (
    <div className="space-y-1.5">
      {label && (
        <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <Sparkles className="h-3 w-3 text-[#866528]" />
          <span>{label}</span>
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(prompt)}
            className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-[#2c4152] transition-colors hover:border-[#2c4152] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
