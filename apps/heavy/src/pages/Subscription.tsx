import { For, Show, createResource, createSignal } from 'solid-js';
import { Navigate } from '@solidjs/router';
import { Card, CardBody, CardTitle } from 'components';
import {
  cancelSubscription, changePlan, createBillingPortal, getBillingProducts,
  getSubscription, hasSession, resumeSubscription,
} from '../lib/billing';
import { openBillingUrl } from '../lib/openBilling';

export default function Subscription() {
  const [authenticated] = createResource(hasSession);
  const [state, { refetch }] = createResource(() => authenticated() ? getSubscription() : undefined);
  const [plans] = createResource(() => getBillingProducts('pricing'));
  const [pending, setPending] = createSignal('');
  const [error, setError] = createSignal('');
  const action = async (name: string, operation: () => Promise<unknown>) => {
    setPending(name); setError('');
    try { await operation(); await refetch(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Subscription action failed.'); }
    finally { setPending(''); }
  };
  return <Show when={!authenticated.loading} fallback={<div class="loading loading-spinner m-8" />}>
    <Show when={authenticated()} fallback={<Navigate href={`/signin?returnTo=${encodeURIComponent('/account/subscription')}`} />}>
      <div class="px-4 py-6">
        <h1 class="text-3xl font-black">Your subscription</h1>
        <Show when={error()}><div class="alert alert-error mt-4">{error()}</div></Show>
        <Show when={state()?.subscription} fallback={<Card class="mt-6 bg-base-100 shadow"><CardBody>
          <CardTitle>No current subscription</CardTitle><a class="btn btn-primary mt-3" href="/pricing">View plans</a>
        </CardBody></Card>}>{(subscription) =>
          <div class="mt-6 grid gap-4 lg:grid-cols-2">
            <Card class="bg-base-100 shadow"><CardBody>
              <CardTitle>{subscription().productName}</CardTitle>
              <p>Status: {subscription().status}</p>
              <p>Renews through {new Date(subscription().currentPeriodEnd).toLocaleDateString()}.</p>
              <div class="mt-4 flex flex-wrap gap-2">
                <button class="btn btn-outline" onClick={() => action('portal', async () => openBillingUrl((await createBillingPortal()).url))}>Portal</button>
                <Show when={subscription().cancelAtPeriodEnd}
                  fallback={<button class="btn btn-error btn-outline" onClick={() => action('cancel', () => cancelSubscription())}>Cancel</button>}>
                  <button class="btn btn-primary" onClick={() => action('resume', resumeSubscription)}>Resume</button>
                </Show>
              </div>
            </CardBody></Card>
            <Card class="bg-base-100 shadow"><CardBody>
              <CardTitle>Change plan</CardTitle>
              <For each={(plans()?.products ?? []).filter((plan) => plan.id !== subscription().productId)}>{(plan) =>
                <button class="btn btn-outline justify-between" disabled={Boolean(pending())}
                  onClick={() => action(plan.id, () => changePlan({ planId: plan.id }))}>
                  <span>{plan.name}</span><span>{plan.priceLabel}</span>
                </button>}
              </For>
            </CardBody></Card>
          </div>}
        </Show>
      </div>
    </Show>
  </Show>;
}
