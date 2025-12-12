// Add chrome global declaration to fix TypeScript errors
declare const chrome: any;

import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { MessageType, AppSettings, APP_IDS } from './types';
import { getSettings } from './services/storageService';

// --- Overlay Component ---
const SubtitleOverlay: React.FC = () => {
  const [originalText, setOriginalText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  
  // Debounce ref
  const lastProcessedText = useRef<string>('');

  // 1. Load Settings
  useEffect(() => {
    const initSettings = async () => {
      const s = await getSettings();
      setSettings(s);
    };
    initSettings();

    // Listen for updates from Popup
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.onMessage.addListener((msg: any) => {
        if (msg.type === 'SETTINGS_UPDATED') {
          initSettings();
        }
      });
    }
  }, []);

  // 2. DOM Observer Logic
  useEffect(() => {
    if (!settings?.isEnabled || !settings.apiKey) return;

    // Yle Areena subtitle container class selector
    // Note: This is fragile and depends on Yle's HTML structure not changing.
    // Common selectors found in Yle player: .yle-player-subtitle-text, or aria-live regions
    const checkForSubtitles = () => {
      // Strategy: Look for the specific subtitle container usually injected by the player
      // We look for any element that seems to hold current subtitle text
      const potentialSubs = document.querySelectorAll(
        '[class*="subtitle-text"], [class*="SubtitleText"], .yle-player-subtitle-text'
      );
      
      let foundText = '';
      potentialSubs.forEach((el) => {
        if (el.textContent) foundText += el.textContent + ' ';
      });

      foundText = foundText.trim();

      if (foundText && foundText !== lastProcessedText.current) {
        lastProcessedText.current = foundText;
        setOriginalText(foundText);
        setIsVisible(true);
        
        // Request translation from Background script
        if (typeof chrome !== 'undefined' && chrome.runtime) {
          chrome.runtime.sendMessage({
            type: MessageType.TRANSLATE_REQUEST,
            payload: { text: foundText }
          }, (response: any) => {
            if (response && response.translated) {
              setTranslatedText(response.translated);
            }
          });
        }
      } else if (!foundText) {
        // Hide if no subtitles found for a few seconds (optional debounce here)
        // For now, immediate clear to be responsive
        setIsVisible(false);
      }
    };

    const intervalId = setInterval(checkForSubtitles, 500); // Poll every 500ms

    // MutationObserver is better if we can identify the parent accurately, 
    // but polling is more robust against player re-renders in extensions.
    
    return () => clearInterval(intervalId);
  }, [settings]);

  if (!isVisible || !translatedText || !settings?.isEnabled) return null;

  return (
    <div 
      data-testid={APP_IDS.CONTENT.SUBTITLE_BOX}
      style={{
        position: 'fixed',
        bottom: '12%',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        color: '#fbbf24', // Amber-400 for high contrast
        padding: '12px 24px',
        borderRadius: '8px',
        zIndex: 99999,
        textAlign: 'center',
        maxWidth: '80%',
        fontSize: '1.25rem',
        fontFamily: 'sans-serif',
        pointerEvents: 'none', // Let clicks pass through to video
        textShadow: '0px 2px 4px rgba(0,0,0,0.8)',
        transition: 'opacity 0.2s ease-in-out'
      }}
    >
      <div style={{ fontSize: '0.85em', color: '#cbd5e1', marginBottom: '4px' }}>
        {originalText}
      </div>
      <div style={{ fontWeight: 'bold' }}>
        {translatedText}
      </div>
    </div>
  );
};

// --- Injection Logic ---
const injectOverlay = () => {
  const existingRoot = document.getElementById(APP_IDS.CONTENT.OVERLAY_CONTAINER);
  if (existingRoot) return; // Already injected

  const rootDiv = document.createElement('div');
  rootDiv.id = APP_IDS.CONTENT.OVERLAY_CONTAINER;
  document.body.appendChild(rootDiv);

  const root = ReactDOM.createRoot(rootDiv);
  root.render(<SubtitleOverlay />);
};

// Run injection when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectOverlay);
} else {
  injectOverlay();
}