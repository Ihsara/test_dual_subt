export enum MessageType {
  TRANSLATE_REQUEST = 'TRANSLATE_REQUEST',
  TRANSLATE_RESPONSE = 'TRANSLATE_RESPONSE',
  SETTINGS_UPDATED = 'SETTINGS_UPDATED'
}

export interface AppSettings {
  apiKey: string;
  isEnabled: boolean;
  targetLanguage: string;
}

export interface TranslationRequest {
  text: string;
  targetLang: string;
}

export interface TranslationResponse {
  original: string;
  translated: string;
  error?: string;
}

export interface ExtensionMessage {
  type: MessageType;
  payload?: any;
}

// Identifier constants for testing and DOM selection
export const APP_IDS = {
  POPUP: {
    INPUT_KEY: 'input_api_key',
    BTN_SAVE: 'btn_save_settings',
    TOGGLE_ENABLE: 'toggle_enable_extension',
    STATUS_TEXT: 'text_status_message',
  },
  CONTENT: {
    OVERLAY_CONTAINER: 'yle-dual-sub-overlay-root',
    SUBTITLE_BOX: 'dual-sub-box-display',
  }
};