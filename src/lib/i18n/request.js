import { lang } from 'next/root-params';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from './routing';

export default getRequestConfig(async ({ locale }) => {
  // Use explicit locale override if provided (e.g. getTranslations({ locale })),
  // otherwise read the [lang] root parameter via next/root-params.
  const candidate = locale ?? (await lang());

  if (!hasLocale(routing.locales, candidate)) {
    notFound();
  }

  return {
    locale: candidate,
    messages: (await import(`./messages/${candidate}.json`)).default,
  };
});
