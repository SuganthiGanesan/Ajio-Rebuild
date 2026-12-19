import { getAllProducts } from '../../services/catalogService';
import { recommendFromCatalog } from './recommendationEngine';

// Optional server-side LLM proxy URL (no secret LLM API keys are ever placed in frontend code)
const ASSISTANT_PROXY_URL = import.meta.env.VITE_ASSISTANT_API_URL || '';

export const INITIAL_SUGGESTED_PROMPTS = [
  'Suggest a casual outfit under ₹2000',
  'I need an office outfit for women',
  'Show me black shirts',
  'Recommend a complete outfit with shoes',
  'Show me dresses under ₹1500',
  'I need comfortable clothes for college',
];

export const REFINEMENT_SUGGESTED_PROMPTS = [
  'Only black colour',
  'Under ₹1500',
  'For women',
  'Reset filters',
];

export function isExternalLlmConfigured() {
  return Boolean(ASSISTANT_PROXY_URL);
}

/**
 * Generates grounded fashion recommendations strictly from the 55-product catalog.
 * Keeps external LLM integration decoupled: when no proxy backend is configured,
 * runs deterministically via the catalogue-based recommendationEngine.
 */
export async function askFashionAssistant(messageText, sessionPreferences = {}) {
  const catalog = getAllProducts();
  const engineResult = recommendFromCatalog(catalog, messageText, sessionPreferences);

  // Brief realistic async tick so typing state renders cleanly; ready for future backend LLM proxy
  await new Promise((resolve) => setTimeout(resolve, 260));

  return {
    engineMode: 'catalogue',
    engineLabel: 'Catalogue-Based Matching',
    replyText: engineResult.replySummary,
    followUpQuestion: engineResult.followUpQuestion,
    products: engineResult.products,
    outfits: engineResult.outfits,
    preferences: engineResult.preferences,
  };
}
