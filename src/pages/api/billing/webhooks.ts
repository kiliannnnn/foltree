import type { APIRoute } from 'astro';
import { billingProvider } from '@/lib/billing';

export const POST: APIRoute = billingProvider.webhooks;
