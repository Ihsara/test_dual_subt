// Add Jest global declarations to fix TypeScript errors
declare const jest: any;
declare const describe: any;
declare const beforeEach: any;
declare const test: any;
declare const expect: any;
declare const global: any;

import { translateText } from '../services/geminiService';

describe('DeepL Translation Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test('should return empty string for empty input', async () => {
    const result = await translateText('', 'English', 'fake-key');
    expect(result).toBe('');
  });

  test('should call DeepL Free API when key ends with :fx', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ translations: [{ text: 'Hello World' }] })
    });

    const text = 'Hei maailma';
    const apiKey = 'test-api-key:fx';
    
    await translateText(text, 'English', apiKey);
    
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api-free.deepl.com/v2/translate',
      expect.objectContaining({
        headers: expect.objectContaining({
            'Authorization': 'DeepL-Auth-Key test-api-key:fx'
        }),
        body: expect.stringContaining('"text":["Hei maailma"]')
      })
    );
  });

  test('should call DeepL Pro API when key does not end with :fx', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ translations: [{ text: 'Hello World' }] })
    });

    const text = 'Hei maailma';
    const apiKey = 'test-api-key-pro';
    
    await translateText(text, 'English', apiKey);
    
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.deepl.com/v2/translate',
      expect.anything()
    );
  });

  test('should cache translations', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ translations: [{ text: 'Cached' }] })
    });

    const text = 'Test Cache';
    // First call
    await translateText(text, 'English', 'key');
    // Second call
    await translateText(text, 'English', 'key');
    
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});