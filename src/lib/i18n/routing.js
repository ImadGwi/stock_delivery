import { defineRouting } from 'next-intl/routing';
import { supportedLocales, defaultLocale } from './languages';

export const routing = defineRouting({
  locales: supportedLocales,
  defaultLocale: defaultLocale,
  localePrefix: 'always',
});
