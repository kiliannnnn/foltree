import type { APIRoute } from 'astro';
import { billingProvider } from '@/lib/billing';

export const GET: APIRoute = billingProvider.checkout;
