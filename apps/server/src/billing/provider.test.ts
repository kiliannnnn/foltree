import { afterEach, describe, expect, it } from 'vitest';
import { validateBillingReturnUrl } from './provider';

const originalNodeEnv = process.env.NODE_ENV;
const originalOrigins = process.env.CORS_ALLOWED_ORIGINS;

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv;
  process.env.CORS_ALLOWED_ORIGINS = originalOrigins;
});

describe('billing return URL validation', () => {
  it('allows localhost outside production', () => {
    process.env.NODE_ENV = 'development';
    expect(validateBillingReturnUrl('http://localhost:4321/success'))
      .toBe('http://localhost:4321/success');
  });

  it('allows configured production origins', () => {
    process.env.NODE_ENV = 'production';
    process.env.CORS_ALLOWED_ORIGINS = 'https://app.example.com';
    expect(validateBillingReturnUrl('https://app.example.com/dashboard'))
      .toBe('https://app.example.com/dashboard');
  });

  it('rejects unlisted production origins', () => {
    process.env.NODE_ENV = 'production';
    process.env.CORS_ALLOWED_ORIGINS = 'https://app.example.com';
    expect(() => validateBillingReturnUrl('https://attacker.example/return'))
      .toThrow('The return URL origin is not allowed.');
  });
});
