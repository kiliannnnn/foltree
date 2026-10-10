import { getRelativeLocaleUrl } from '~/i18n/utils';

export type NavLink = {
  key: string;
  href: string;
  label: string;
  icon: string;
};

export function getNavLinks(lang: string, t: (k: any) => string, tRoute: (r: any) => string): NavLink[] {
  return [
    {
      key: 'home',
      href: getRelativeLocaleUrl(lang, ""),
      label: t('nav.home'),
      icon: 'home_outline',
    },
    {
      key: 'about',
      href: getRelativeLocaleUrl(lang, tRoute('about')),
      label: t('nav.about'),
      icon: 'about_outline',
    },
    {
      key: 'contact',
      href: getRelativeLocaleUrl(lang, tRoute('contact')),
      label: t('nav.contact'),
      icon: 'letter_outline',
    },
  ];
}
