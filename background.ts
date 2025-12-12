// Add chrome global declaration to fix TypeScript errors
declare const chrome: any;

import { MessageType, ExtensionMessage, TranslationResponse } from './types';
import { translateText } from './services/geminiService';
import { getSettings } from './services/storageService';

// Listener for messages from content script or popup
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender: any, sendResponse: any) => {
  if (message.type === MessageType.TRANSLATE_REQUEST) {
    handleTranslation(message.payload, sendResponse);
    return true; // Indicates asynchronous response
  }
});

const handleTranslation = async (payload: any, sendResponse: (response: TranslationResponse) => void) => {
  const { text } = payload;
  
  try {
    const settings = await getSettings();
    
    if (!settings.apiKey) {
      sendResponse({ original: text, translated: '', error: 'API Key missing' });
      return;
    }

    const translated = await translateText(text, settings.targetLanguage, settings.apiKey);
    sendResponse({ original: text, translated });
  } catch (err) {
    sendResponse({ original: text, translated: '', error: 'Translation Failed' });
  }
};