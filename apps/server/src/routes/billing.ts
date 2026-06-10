import type { FastifyInstance, FastifyRequest } from 'fastify';
import type {
  BillingCancelSubscriptionRequest,
  BillingChangePlanRequest,
  BillingPortalRequest,
  BillingProductCheckoutRequest,
  BillingProductPlacement,
  BillingSubscribeRequest,
  BillingTipCheckoutRequest,
} from 'types';
import { BillingError, sendBillingError } from '../billing/errors';
import { BillingStore } from '../billing/store';
import type { BillingProvider, BillingUser } from '../billing/types';

const currentStatuses = new Set(['incomplete', 'trialing', 'active', 'past_due', 'unpaid']);

async function authenticatedUser(request: FastifyRequest, supabase: any): Promise<BillingUser> {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith('Bearer ') || !supabase) {
    throw new BillingError(401, 'authentication_required', 'Authentication is required.');
  }
  const token = authorization.slice('Bearer '.length).trim();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw new BillingError(401, 'invalid_session', 'The session is invalid or expired.');
  }
  return { id: data.user.id, email: data.user.email };
}

function body<T>(request: FastifyRequest) {
  if (!request.body || typeof request.body !== 'object') {
    throw new BillingError(400, 'invalid_request', 'A JSON request body is required.');
  }
  return request.body as T;
}

function validatePlacement(value?: string): BillingProductPlacement | undefined {
  if (!value) return undefined;
  if (!['pricing', 'catalog', 'tip'].includes(value)) {
    throw new BillingError(400, 'invalid_placement', 'Product placement must be pricing, catalog, or tip.');
  }
  return value as BillingProductPlacement;
}

async function validatedProduct(
  provider: BillingProvider,
  productId: string,
  placement: BillingProductPlacement,
) {
  const products = await provider.listProducts(placement);
  const product = products.find((candidate) => candidate.id === productId);
  if (!product) throw new BillingError(400, 'invalid_product', 'The product is unknown or unavailable.');
  return product;
}

async function currentSubscription(
  provider: BillingProvider,
  store: BillingStore,
  user: BillingUser,
  request: FastifyRequest,
) {
  if (!store.enabled) {
    throw new BillingError(
      503,
      'billing_persistence_unavailable',
      'Subscription persistence is not configured on the server.',
      true,
    );
  }
  const stored = await store.getSubscription(user.id);
  const stale = !stored || Date.now() - new Date(stored.updatedAt).getTime() > 5 * 60_000;
  if (!stale) return stored;
  try {
    const reconciled = await provider.findSubscription(user.id);
    if (!reconciled) return null;
    await store.persistReconciliation(user.id, user.email, reconciled);
    const persisted = await store.getSubscription(user.id);
    if (!persisted) {
      throw new Error('Reconciled subscription was not persisted.');
    }
    return persisted;
  } catch (error) {
    request.log.error(
      { err: error, requestId: request.id, userId: user.id },
      'Billing subscription reconciliation failed',
    );
    throw new BillingError(
      503,
      'subscription_reconciliation_failed',
      'The subscription could not be synchronized. Please retry shortly.',
      true,
    );
  }
}

export async function registerBillingRoutes(
  fastify: FastifyInstance,
  dependencies: { supabase: any; provider: BillingProvider; store: BillingStore },
) {
  const { supabase, provider, store } = dependencies;
  const billingStatus = () => ({ ...provider.status(), persistenceReady: store.enabled });

  fastify.get('/billing/status', async () => billingStatus());

  fastify.get('/billing/products', async (request, reply) => {
    try {
      const placement = validatePlacement((request.query as { placement?: string }).placement);
      return { status: billingStatus(), products: await provider.listProducts(placement) };
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/products/checkout', async (request, reply) => {
    try {
      const input = body<BillingProductCheckoutRequest>(request);
      if (!Array.isArray(input.productIds) || input.productIds.length === 0) {
        throw new BillingError(400, 'invalid_products', 'At least one product is required.');
      }
      const products = await provider.listProducts('catalog');
      if (input.productIds.some((id) => !products.some((product) => product.id === id && !product.recurring))) {
        throw new BillingError(400, 'invalid_product', 'Checkout contains an unavailable catalog product.');
      }
      return await provider.createProductCheckout(input.productIds, input);
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/tips/checkout', async (request, reply) => {
    try {
      const input = body<BillingTipCheckoutRequest>(request);
      const product = await validatedProduct(provider, input.productId, 'tip');
      if (!Number.isInteger(input.amount) || !product.customPrice
        || input.amount < product.customPrice.minimumAmount
        || (product.customPrice.maximumAmount !== null && input.amount > product.customPrice.maximumAmount)) {
        throw new BillingError(400, 'invalid_tip_amount', 'The tip amount is outside the allowed range.');
      }
      return await provider.createTipCheckout(input.productId, input.amount, input);
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.get('/billing/checkouts/:id/status', async (request, reply) => {
    try {
      const summary = await provider.purchaseSummary((request.params as { id: string }).id);
      if (!summary) throw new BillingError(404, 'checkout_not_found', 'The completed checkout was not found.');
      return summary;
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.get('/billing/subscription', async (request, reply) => {
    try {
      const user = await authenticatedUser(request, supabase);
      return { subscription: await currentSubscription(provider, store, user, request) };
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/subscription/subscribe', async (request, reply) => {
    try {
      const user = await authenticatedUser(request, supabase);
      const input = body<BillingSubscribeRequest>(request);
      const plan = await validatedProduct(provider, input.planId, 'pricing');
      if (!plan.recurring) throw new BillingError(400, 'invalid_plan', 'The selected product is not a subscription plan.');
      const current = await currentSubscription(provider, store, user, request);
      if (current && currentStatuses.has(current.status)) {
        throw new BillingError(409, 'subscription_exists', 'This account already has a current subscription.');
      }
      return await provider.createSubscriptionCheckout(user, input.planId, input);
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/subscription/change', async (request, reply) => {
    try {
      const user = await authenticatedUser(request, supabase);
      const input = body<BillingChangePlanRequest>(request);
      const plan = await validatedProduct(provider, input.planId, 'pricing');
      if (!plan.recurring) throw new BillingError(400, 'invalid_plan', 'The selected product is not a subscription plan.');
      const current = await currentSubscription(provider, store, user, request);
      if (!current || !currentStatuses.has(current.status)) {
        throw new BillingError(404, 'subscription_not_found', 'No current subscription was found.');
      }
      if (current.productId === input.planId) {
        throw new BillingError(409, 'plan_unchanged', 'The subscription already uses this plan.');
      }
      const subscription = await provider.changePlan(current.id, input.planId);
      await store.persistReconciliation(user.id, user.email, subscription);
      return { subscription };
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/subscription/cancel', async (request, reply) => {
    try {
      const user = await authenticatedUser(request, supabase);
      const input = body<BillingCancelSubscriptionRequest>(request);
      if (input.comment && input.comment.length > 1000) {
        throw new BillingError(400, 'invalid_comment', 'Cancellation comments are limited to 1000 characters.');
      }
      const current = await currentSubscription(provider, store, user, request);
      if (!current || !currentStatuses.has(current.status)) {
        throw new BillingError(404, 'subscription_not_found', 'No current subscription was found.');
      }
      if (current.cancelAtPeriodEnd) {
        throw new BillingError(409, 'cancellation_pending', 'The subscription is already scheduled for cancellation.');
      }
      const subscription = await provider.cancel(current.id, input.reason, input.comment);
      await store.persistReconciliation(user.id, user.email, subscription);
      return { subscription };
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/subscription/resume', async (request, reply) => {
    try {
      const user = await authenticatedUser(request, supabase);
      const current = await currentSubscription(provider, store, user, request);
      if (!current || !current.cancelAtPeriodEnd) {
        throw new BillingError(409, 'subscription_not_canceling', 'The subscription is not scheduled for cancellation.');
      }
      const subscription = await provider.resume(current.id);
      await store.persistReconciliation(user.id, user.email, subscription);
      return { subscription };
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/subscription/portal', async (request, reply) => {
    try {
      const user = await authenticatedUser(request, supabase);
      const input = body<BillingPortalRequest>(request);
      return await provider.createPortal(user.id, input.returnUrl);
    } catch (error) {
      return sendBillingError(request, reply, error);
    }
  });

  fastify.post('/billing/webhooks/polar', { config: { rawBody: true } }, async (request, reply) => {
    let event;
    try {
      const rawBody = (request as FastifyRequest & { rawBody?: string }).rawBody;
      if (!rawBody) throw new BillingError(400, 'missing_webhook_body', 'The webhook body is missing.');
      const headers = Object.fromEntries(Object.entries(request.headers)
        .filter((entry): entry is [string, string | string[]] => entry[1] !== undefined)
        .map(([key, value]) => [key, Array.isArray(value) ? value.join(',') : value]));
      event = provider.validateWebhook(rawBody, headers);
    } catch (error) {
      request.log.warn({ error }, 'Billing webhook validation failed');
      return sendBillingError(request, reply,
        error instanceof BillingError ? error : new BillingError(400, 'invalid_webhook', 'Invalid webhook signature or payload.'));
    }
    try {
      if (event) await store.processWebhook(event);
      return reply.code(200).send({ received: true });
    } catch (error) {
      request.log.error(
        { err: error, requestId: request.id, eventId: event?.id },
        'Billing webhook persistence failed',
      );
      return sendBillingError(request, reply, error);
    }
  });
}

export default registerBillingRoutes;
