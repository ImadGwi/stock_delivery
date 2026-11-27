/**
 * Language configuration and metadata object.
 * Designed to easily scale to more languages (e.g., en, es, de, etc.) in the future.
 */
export const languages = {
  fr: {
    code: 'fr',
    name: 'Français',
    nativeName: 'Français',
    dir: 'ltr',
    flag: '🇫🇷',
    dateFormat: 'DD/MM/YYYY',
    fontClass: 'font-sans',
  },
  ar: {
    code: 'ar',
    name: 'Arabe',
    nativeName: 'العربية',
    dir: 'rtl',
    flag: '🇩🇿',
    dateFormat: 'YYYY/MM/DD',
    fontClass: 'font-sans',
  },
};

export const defaultLocale = 'fr';
export const supportedLocales = Object.keys(languages);

/**
 * Returns true if the given locale is RTL (Right-to-Left).
 */
export const isRTL = (locale) => {
  return languages[locale]?.dir === 'rtl';
};

/**
 * Helper to get language metadata.
 */
export const getLanguageConfig = (locale) => {
  return languages[locale] || languages[defaultLocale];
};
