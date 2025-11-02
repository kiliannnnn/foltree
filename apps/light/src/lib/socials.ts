export type SocialLink = {
  key: string;
  href: string;
  label: string;
  icon: string;
};

/**
 * Return the list of social links used in the site footer.
 * Replace href values with real URLs when available.
 */
export function getSocialLinks(): SocialLink[] {
  return [
    { key: 'portfolio', href: 'https://kilian.ovh', label: 'Portfolio', icon: 'portfolio' },
    { key: 'github', href: 'https://github.com/kiliannnnn', label: 'GitHub', icon: 'github' },
    { key: 'npm', href: 'https://www.npmjs.com/~kiliannnnn', label: 'npm', icon: 'npm' },
  ];
}

export default getSocialLinks;
