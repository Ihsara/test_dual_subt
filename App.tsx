// Add chrome global declaration to fix TypeScript errors
declare const chrome: any;

import React, { useState, useEffect } from 'react';
import { Settings, Save, Power, ExternalLink } from 'lucide-react';
import { getSettings, saveSettings } from './services/storageService';
import { AppSettings, APP_IDS } from './types';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const settings = await getSettings();
      setApiKey(settings.apiKey);
      setIsEnabled(settings.isEnabled);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const handleSave = async () => {
    const settings: AppSettings = {
      apiKey,
      isEnabled,
      targetLanguage: 'English'
    };
    await saveSettings(settings);
    setStatus('Settings saved!');
    setTimeout(() => setStatus(''), 2000);

    // Notify active tabs
    if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs: any[]) => {
            if (tabs[0]?.id) {
                chrome.tabs.sendMessage(tabs[0].id, { type: 'SETTINGS_UPDATED' });
            }
        });
    }
  };

  if (isLoading) return <div className="p-4 text-center">Loading...</div>;

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-indigo-600 text-white p-4 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            <h1 className="font-bold text-lg">Yle Translator</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 flex flex-col gap-6">
        
        {/* Toggle Switch */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <span className="font-medium">Enable Translation</span>
            <button
                data-testid={APP_IDS.POPUP.TOGGLE_ENABLE}
                onClick={() => setIsEnabled(!isEnabled)}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${isEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
            >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${isEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
        </div>

        {/* API Key Input */}
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
                DeepL API Key
            </label>
            <input
                data-testid={APP_IDS.POPUP.INPUT_KEY}
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste your DeepL key (ends in :fx for free)"
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
            <a 
                href="https://www.deepl.com/your-account/keys" 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-indigo-600 flex items-center gap-1 hover:underline"
            >
                Get a key from DeepL <ExternalLink className="w-3 h-3" />
            </a>
        </div>

        {/* Save Button */}
        <button
            data-testid={APP_IDS.POPUP.BTN_SAVE}
            onClick={handleSave}
            disabled={!apiKey}
            className="mt-auto w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg shadow-lg transform active:scale-95 transition-all flex items-center justify-center gap-2"
        >
            <Save className="w-5 h-5" />
            Save Settings
        </button>

        {status && (
            <div 
                data-testid={APP_IDS.POPUP.STATUS_TEXT}
                className="text-center text-green-600 text-sm font-medium animate-pulse"
            >
                {status}
            </div>
        )}
      </main>

      <footer className="p-3 text-center text-xs text-slate-400 bg-slate-100 border-t">
        Powered by DeepL API
      </footer>
    </div>
  );
};

export default App;