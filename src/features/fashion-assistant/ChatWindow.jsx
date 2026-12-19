import { useEffect, useRef, useState } from 'react';
import { Minus, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import ChatMessage from './ChatMessage';
import SuggestedPrompts from './SuggestedPrompts';
import {
  INITIAL_SUGGESTED_PROMPTS,
  REFINEMENT_SUGGESTED_PROMPTS,
  isExternalLlmConfigured,
} from './fashionAssistantService';
import { summarizeActivePreferences } from './assistantUtils';

export default function ChatWindow({
  messages,
  preferences,
  isLoading,
  error,
  onSendMessage,
  onResetChat,
  onMinimize,
  onClose,
}) {
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState('');
  const scrollRef = useRef(null);

  const activePrefChips = summarizeActivePreferences(preferences);
  const usingExternalLlm = isExternalLlmConfigured();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const submitQuery = (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      setValidationError('Please enter a fashion request or choose a prompt below.');
      return;
    }
    setValidationError('');
    setInput('');
    onSendMessage(trimmed);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitQuery(input);
  };

  return (
    <section
      role="dialog"
      aria-label="AJIO Fashion Assistant"
      className="fixed inset-x-3 bottom-3 z-50 flex h-[82vh] max-h-[640px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[410px] md:w-[430px]"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-2 bg-[#2c4152] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#866528] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-sm font-bold tracking-wide">Style Assistant</h2>
              <span className="rounded-sm bg-white/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider">
                {usingExternalLlm ? 'AI Powered' : 'Catalogue AI'}
              </span>
            </div>
            <p className="truncate text-[10px] text-white/75">
              {usingExternalLlm
                ? 'LLM-assisted catalog stylist'
                : 'Grounded catalogue matching (55 products)'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onResetChat}
            title="Reset conversation"
            aria-label="Reset assistant conversation"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onMinimize}
            title="Minimise assistant"
            aria-label="Minimise assistant"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close assistant"
            aria-label="Close assistant"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Remembered Session Preference Bar */}
      {activePrefChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-[#f8f9fa] px-3.5 py-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Active:
          </span>
          {activePrefChips.map((chip) => (
            <span
              key={chip.key}
              className="rounded-sm border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#2c4152]"
            >
              {chip.label}
            </span>
          ))}
        </div>
      )}

      {/* Scrollable Chat History */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 px-3.5 py-4"
      >
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#866528] text-white">
              <Sparkles className="h-3 w-3 animate-pulse" />
            </span>
            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-[#2c4152]">
              Finding matching catalogue styles...
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}
      </div>

      {/* Suggested Prompts Drawer */}
      <div className="border-t border-slate-100 bg-[#f8f9fa] px-3.5 py-2.5">
        <SuggestedPrompts
          prompts={messages.length <= 1 ? INITIAL_SUGGESTED_PROMPTS : REFINEMENT_SUGGESTED_PROMPTS}
          label={messages.length <= 1 ? 'Try Asking' : 'Refine Results'}
          disabled={isLoading}
          onSelect={(promptText) => submitQuery(promptText)}
        />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-200 bg-white p-3"
      >
        {validationError && (
          <p className="mb-1.5 text-[11px] font-medium text-red-700">{validationError}</p>
        )}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="e.g. Casual outfit under ₹2000..."
            aria-label="Ask fashion assistant"
            className="flex-1 rounded-full border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs sm:text-sm text-[#2c4152] placeholder:text-slate-400 focus:border-[#2c4152] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading}
            aria-label="Send message"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2c4152] text-white transition-colors hover:bg-[#1e2d3a] disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </section>
  );
}
