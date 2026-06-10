import { For, Show, createResource, createSignal } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { Card, CardBody, CardTitle } from 'components';
import { BillingRequestError, getBillingProducts, subscribe } from '../lib/billing';
import { changePlan, getSubscription, hasSession } from '../lib/billing';
import { openBillingUrl } from '../lib/openBilling';

export default function Pricing() {
  const navigate = useNavigate();
  const [plans, { refetch }] = createResource(() => getBillingProducts('pricing'));
  const [authenticated] = createResource(hasSession);
  const [subscription, { refetch: refetchSubscription }] = createResource(
    () => authenticated(),
    (signedIn) => signedIn ? getSubscription() : undefined,
  );
  const [pending, setPending] = createSignal<string>();
  const [error, setError] = createSignal('');

  const choose = async (planId: string) => {
    setPending(planId);
    setError('');
    try {
      const current = subscription()?.subscription;
      if (current) {
        if (current.productId === planId) {
          navigate('/account/subscription');
          return;
        }
        await changePlan({ planId });
        await refetchSubscription();
        navigate('/account/subscription');
        return;
      }
      const session = await subscribe({ planId });
      await openBillingUrl(session.url);
    } catch (reason) {
      if (reason instanceof BillingRequestError && reason.status === 401) {
        navigate(`/signin?returnTo=${encodeURIComponent('/pricing')}`);
      } else if (reason instanceof BillingRequestError && reason.code === 'subscription_exists') {
        await refetchSubscription();
        navigate('/account/subscription');
      } else {
        setError(reason instanceof Error ? reason.message : 'Unable to subscribe.');
      }
    } finally {
      setPending();
    }
  };

  return <div class="px-4 py-6">
    <h1 class="text-3xl font-black">Pricing</h1>
    <p class="mt-2 text-base-content/60">Choose a subscription plan. An account is required at checkout.</p>
    <Show when={error()}><div class="alert alert-error mt-4">{error()}</div></Show>
    <Show when={!plans.loading} fallback={<div class="loading loading-spinner mt-8" />}>
      <Show when={plans()?.status.enabled} fallback={<button class="btn mt-6" onClick={() => refetch()}>Retry</button>}>
        <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <For each={plans()?.products ?? []}>{(plan) =>
            <Card class={`bg-base-100 shadow ${plan.featured ? 'ring-2 ring-primary' : ''}`}>
              <CardBody>
                <CardTitle>{plan.name}</CardTitle>
                <p class="text-base-content/70">{plan.description}</p>
                <div class="mt-3 text-2xl font-bold">{plan.priceLabel}</div>
                <Show when={plan.trialLabel}><p class="text-success">{plan.trialLabel}</p></Show>
                <button class="btn btn-primary mt-4" disabled={Boolean(pending())} onClick={() => choose(plan.id)}>
                  {pending() === plan.id
                    ? 'Updating...'
                    : subscription()?.subscription?.productId === plan.id
                      ? 'Manage current plan'
                      : subscription()?.subscription
                        ? `Change to ${plan.name}`
                        : plan.ctaLabel}
                </button>
              </CardBody>
            </Card>}
          </For>
        </div>
      </Show>
    </Show>
  </div>;
}
