import { en } from './locales/en';
import { fr } from './locales/fr';
import { es } from './locales/es';
import { ja } from './locales/ja';
export { routes } from './routes';

export const languages = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  ja: '日本語',
};

export const defaultLang = 'en';

export const showDefaultLang = false;

export const ui = {
  en,
  fr,
  es,
  ja,
} as const;
