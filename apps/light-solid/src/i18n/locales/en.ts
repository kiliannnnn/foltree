export const en = {
  // common
  'theme': 'Theme',
  'language': 'Language',

  // pages
  'nav.home': 'Home',
  'nav.about': 'About',
  'nav.copyright': 'Copyright',
  'nav.cgu': 'Terms of Use',
  'nav.cgv': 'Terms of Sale',
  'nav.contact': 'Contact',
  'nav.privacy': 'Privacy',
  'nav.cookies': 'Cookies',
  'nav.legalNotice': 'Legal Notice',
  'nav.legalInfo': 'Legal Info',
  'nav.accessibility': 'Accessibility',

  // error pages
  'error.401.title': "Unauthorized",
  'error.401.message': "Unauthorized access. You must be signed in to view this page.",
  'error.403.title': "Forbidden",
  'error.403.message': "You do not have permission to access this page.",
  'error.404.title': "Not Found",
  'error.404.message': "The star you are looking for was not found in this galaxy.",
  'error.418.title': "I'm a teapot",
  'error.418.message': "I'm a teapot — the server refuses to brew coffee with this request.",
  'error.503.title': "Service Unavailable",
  'error.503.message': "Service unavailable. Please try again later.",
  'error.maintenance.title': 'Maintenance in progress',
  'error.maintenance.message': 'We are upgrading the site. Please check back shortly.',
  'error.goBack': 'Go Back',
  'error.home': 'Home',

  // auth related content
  'auth.dashboard': 'Dashboard',
  'auth.admin': 'Administrator',
  'auth.signin': 'Sign In',
  'auth.signup': 'Sign Up',
  'auth.signout': 'Sign Out',
  'auth.newHere': 'New here?',
  'auth.forgotPassword': 'Forgot password?',
  'auth.resetPassword': 'Reset password',
  'auth.alreadyHaveAccount': 'Already have an account?',
  'auth.username': 'Username',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.passwordConfirm': 'Confirm password',
  'auth.createAccount': 'Create an account',

  // footer
  'footer.company': 'Company',
  'footer.legal': 'Legal',
  'footer.social': 'Social',

  // meta descriptions
  'meta.home': 'Astronomia — starter templates, components and guides to build fast, accessible multilingual websites with Astro.',
  'meta.about': 'About Kilian — developer portfolio and the tools used to build Astronomia (JavaScript, TypeScript).',
  'meta.contact': 'Contact Kilian for project inquiries, collaboration or support.',
  'meta.privacy': 'Privacy Policy — how Astronomia handles personal data, user rights and contact for data requests.',
  'meta.cookies': 'Cookie Policy — details on cookies used (theme, Supabase session) and cookieless analytics (Rybbit).',
  'meta.legal-notice': 'Legal Notice — publisher and hosting identification and legal contact information.',
  'meta.legal-info': 'Legal & Useful Information — quick links and summaries of the site\'s legal pages and templates.',
  'meta.accessibility': 'Accessibility Statement — accessibility commitments and how to report issues.',
  'meta.terms-of-use': 'Terms of Use — rules and conditions for using the site and its services.',
  'meta.terms-of-sale': 'Terms of Sale — commercial terms and conditions (if applicable).',
  'meta.copyright': 'Copyright Notice — ownership and rights for site content.',
  'meta.signin': 'Sign in to your Astronomia account to access your dashboard and manage settings.',
  'meta.signup': 'Create an Astronomia account — quick sign up to access dashboards, save settings, and more.',
} as const;

export default en;
