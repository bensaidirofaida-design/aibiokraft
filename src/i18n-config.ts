// src\i18n-config.ts
export const i18n = {
  defaultLocale: 'fr',
  locales: ['fr', 'ar'],
} as const;

export type Locale = (typeof i18n)['locales'][number];