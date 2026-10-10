import { For, Show, createResource, createSignal } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Alert, Button, Card, Spinner } from "@galaxy/ui";
import { BillingRequestError, changePlan, getBillingProducts, getSubscription, hasSession, subscribe } from "../lib/billing";
import { openBillingUrl } from "../lib/openBilling";

export default function Pricing() {
  const navigate = useNavigate();
  const [plans, { refetch }] = createResource(() => getBillingProducts("pricing"));
  const [authenticated] = createResource(hasSession);
  const [subscription, { refetch: refetchSubscription }] = createResource(
    () => authenticated(),
    (signedIn) => signedIn ? getSubscription() : undefined,
  );
  const [pending, setPending] = createSignal<string>();
  const [error, setError] = createSignal("");

  const choose = async (planId: string) => {
    setPending(planId);
    setError("");
    try {
      const current = subscription()?.subscription;
      if (current) {
        if (current.productId === planId) {
          navigate("/account/subscription");
          return;
        }
        await changePlan({ planId });
        await refetchSubscription();
        navigate("/account/subscription");
        return;
      }
      const session = await subscribe({ planId });
      await openBillingUrl(session.url);
    } catch (reason) {
      if (reason instanceof BillingRequestError && reason.status === 401) {
        navigate(`/signin?returnTo=${encodeURIComponent("/pricing")}`);
      } else if (reason instanceof BillingRequestError && reason.code === "subscription_exists") {
        await refetchSubscription();
        navigate("/account/subscription");
      } else {
        setError(reason instanceof Error ? reason.message : "Unable to subscribe.");
      }
    } finally {
      setPending();
    }
  };

  return (
    <div class="px-4 py-6">
      <h1 class="text-3xl font-black">Pricing</h1>
      <p class="mt-2 text-[var(--text-muted)]">Choose a subscription plan. An account is required at checkout.</p>
      <Show when={error()}>
        <div class="mt-4"><Alert variant="danger">{error()}</Alert></div>
      </Show>
      <Show when={!plans.loading} fallback={<div class="mt-8"><Spinner /></div>}>
        <Show when={plans()?.status.enabled} fallback={<Button class="mt-6" variant="secondary" onClick={() => refetch()}>Retry</Button>}>
          <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <For each={plans()?.products ?? []}>
              {(plan) => (
                <Card class={plan.featured ? "ring-2 ring-[var(--accent)]" : ""}>
                  <h2 class="text-lg font-semibold">{plan.name}</h2>
                  <p class="mt-2 text-[var(--text-muted)]">{plan.description}</p>
                  <div class="mt-3 text-2xl font-bold">{plan.priceLabel}</div>
                  <Show when={plan.trialLabel}><p class="text-[var(--success)]">{plan.trialLabel}</p></Show>
                  <Button class="mt-4" disabled={Boolean(pending())} loading={pending() === plan.id} onClick={() => choose(plan.id)}>
                    {pending() === plan.id
                      ? "Updating..."
                      : subscription()?.subscription?.productId === plan.id
                        ? "Manage current plan"
                        : subscription()?.subscription
                          ? `Change to ${plan.name}`
                          : plan.ctaLabel}
                  </Button>
                </Card>
              )}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  );
}
