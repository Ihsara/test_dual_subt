// Add chrome global declaration to fix TypeScript errors
declare const chrome: any;

import { AppSettings } from '../types';

const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  isEnabled: true,
  targetLanguage: 'English',
};

export const getSettings = async (): Promise<AppSettings> => {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    const result = await chrome.storage.local.get(['yleDualSubSettings']);
    return result.yleDualSubSettings || DEFAULT_SETTINGS;
  }
  return DEFAULT_SETTINGS;
};

export const saveSettings = async (settings: AppSettings): Promise<void> => {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    await chrome.storage.local.set({ yleDualSubSettings: settings });
  }
};

export const clearSettings = async (): Promise<void> => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.remove(['yleDualSubSettings']);
    }
}