import type { APIRoute } from 'astro';
import { billingAccessToken, billingApi } from '@/lib/billing/server';
import type { BillingSessionResponse } from 'types';

export const POST: APIRoute = async (context) => {
	const token = await billingAccessToken(context);
	if (!token) return new Response('Authentication is required.', { status: 401 });
	const form = await context.request.formData();
	const action = String(form.get('action') ?? '');
	const endpoints: Record<string, string> = {
		change: '/billing/subscription/change',
		cancel: '/billing/subscription/cancel',
		resume: '/billing/subscription/resume',
		portal: '/billing/subscription/portal',
	};
	const endpoint = endpoints[action];
	if (!endpoint) return new Response('Unknown subscription action.', { status: 400 });

	const body = action === 'change'
		? { planId: String(form.get('planId') ?? '') }
		: action === 'cancel'
			? { reason: form.get('reason') || undefined, comment: form.get('comment') || undefined }
			: action === 'portal'
				? { returnUrl: new URL('/dashboard', context.url.origin).toString() }
				: {};
	try {
		const result = await billingApi<BillingSessionResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(body),
		}, token);
		return action === 'portal' ? Response.redirect(result.url, 303) : context.redirect('/dashboard', 303);
	} catch (error) {
		return new Response(error instanceof Error ? error.message : 'Subscription action failed.', { status: 502 });
	}
};
