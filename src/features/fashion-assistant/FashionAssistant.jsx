import { useEffect, useState } from 'react';
import { Maximize2, MessageCircle, Sparkles, X } from 'lucide-react';
import ChatWindow from './ChatWindow';
import { askFashionAssistant } from './fashionAssistantService';

const WELCOME_MESSAGE = {
  id: 'assistant-welcome',
  role: 'assistant',
  text: 'Hi! I am your AJIO Style Assistant. Tell me your occasion, gender, preferred colour, or budget—and I will recommend real in-stock pieces and complete outfits from our 55-product catalog.',
  followUpQuestion: 'Tap a quick suggestion below or type your request to begin.',
  products: [],
  outfits: [],
};

export default function FashionAssistant() {
  const [status, setStatus] = useState('closed'); // 'closed' | 'minimized' | 'open'
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [preferences, setPreferences] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && status === 'open') {
        setStatus('minimized');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status]);

  const handleSendMessage = async (text) => {
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setError('');

    try {
      const response = await askFashionAssistant(text, preferences);
      setPreferences(response.preferences || {});

      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: response.replyText,
        followUpQuestion: response.followUpQuestion,
        products: response.products || [],
        outfits: response.outfits || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err?.message || 'Unable to generate recommendations right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setPreferences({});
    setError('');
  };

  if (status === 'open') {
    return (
      <ChatWindow
        messages={messages}
        preferences={preferences}
        isLoading={isLoading}
        error={error}
        onSendMessage={handleSendMessage}
        onResetChat={handleResetChat}
        onMinimize={() => setStatus('minimized')}
        onClose={() => setStatus('closed')}
      />
    );
  }

  if (status === 'minimized') {
    return (
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-slate-200 bg-[#2c4152] px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
        <button
          type="button"
          onClick={() => setStatus('open')}
          className="inline-flex items-center gap-2 hover:text-amber-200 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#e2c275]" />
          <span>Style Assistant ({Math.max(0, messages.length - 1)} msgs)</span>
          <Maximize2 className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => setStatus('closed')}
          aria-label="Close minimized assistant"
          className="ml-1 rounded-full p-0.5 text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setStatus('open')}
      aria-label="Open Style Assistant"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#2c4152] px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#1e2d3a] cursor-pointer"
    >
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#866528]">
        <MessageCircle className="h-3.5 w-3.5" />
      </span>
      <span>Style AI</span>
    </button>
  );
}
