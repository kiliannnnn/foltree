import { getRelativeLocaleUrl } from '~/i18n/utils';

export type NavLink = {
  key: string;
  href: string;
  label: string;
  icon: string;
};

export function getNavLinks(lang: string, t: (k: any) => string, tRoute: (r: any) => string): NavLink[] {
  const commerceLabels: Record<string, { pricing: string; products: string }> = {
    en: { pricing: 'Pricing', products: 'Products' },
    fr: { pricing: 'Tarifs', products: 'Produits' },
    es: { pricing: 'Precios', products: 'Productos' },
    ja: { pricing: '料金', products: '商品' },
  };
  const labels = commerceLabels[lang] ?? commerceLabels.en;

  return [
    {
      key: 'home',
      href: getRelativeLocaleUrl(lang, ""),
      label: t('nav.home'),
      icon: 'home_outline',
    },
    {
      key: 'pricing',
      href: getRelativeLocaleUrl(lang, tRoute('pricing')),
      label: labels.pricing,
      icon: 'credit_card_outline',
    },
    {
      key: 'products',
      href: getRelativeLocaleUrl(lang, tRoute('catalog')),
      label: labels.products,
      icon: 'package_outline',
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
