// This service now handles DeepL API interactions
// File kept as geminiService.ts to preserve project structure, but logic is DeepL.

// Cache to prevent re-translating the same line immediately
const translationCache = new Map<string, string>();

interface DeepLResponse {
  translations: {
    detected_source_language: string;
    text: string;
  }[];
}

export const translateText = async (
  text: string, 
  targetLang: string, 
  apiKey: string
): Promise<string> => {
  if (!text.trim()) return '';
  
  const cacheKey = `${text}_${targetLang}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey) || '';
  }

  try {
    // Determine DeepL endpoint based on API key type
    // Keys ending in ':fx' are for the API Free plan
    const isFree = apiKey.endsWith(':fx');
    const endpoint = isFree 
      ? 'https://api-free.deepl.com/v2/translate'
      : 'https://api.deepl.com/v2/translate';

    // Map human-readable target lang to ISO code if needed
    // Simple mapping for now, defaulting to EN
    const targetLangCode = targetLang.toUpperCase().startsWith('EN') ? 'EN' : 'EN';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: [text],
        target_lang: targetLangCode
      })
    });

    if (!response.ok) {
        console.error(`DeepL API Error: ${response.status} ${response.statusText}`);
        return '[Translation Error]';
    }

    const data: DeepLResponse = await response.json();
    const translatedText = data.translations?.[0]?.text?.trim() || '';
    
    // Cache the result (limit cache size)
    if (translationCache.size > 200) {
      const firstKey = translationCache.keys().next().value;
      if (firstKey) translationCache.delete(firstKey);
    }
    translationCache.set(cacheKey, translatedText);

    return translatedText;
  } catch (error) {
    console.error('Translation Service Error:', error);
    return '[Translation Error]';
  }
};