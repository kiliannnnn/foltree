import { For, Show, createResource, createSignal } from "solid-js";
import { Navigate } from "@solidjs/router";
import { Alert, Button, Card, Spinner } from "@galaxy/ui";
import {
  cancelSubscription,
  changePlan,
  createBillingPortal,
  getBillingProducts,
  getSubscription,
  hasSession,
  resumeSubscription,
} from "../lib/billing";
import { openBillingUrl } from "../lib/openBilling";

export default function Subscription() {
  const [authenticated] = createResource(hasSession);
  const [state, { refetch }] = createResource(() => authenticated() ? getSubscription() : undefined);
  const [plans] = createResource(() => getBillingProducts("pricing"));
  const [pending, setPending] = createSignal("");
  const [error, setError] = createSignal("");

  const action = async (name: string, operation: () => Promise<unknown>) => {
    setPending(name);
    setError("");
    try {
      await operation();
      await refetch();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Subscription action failed.");
    } finally {
      setPending("");
    }
  };

  return (
    <Show when={!authenticated.loading} fallback={<div class="m-8"><Spinner /></div>}>
      <Show when={authenticated()} fallback={<Navigate href={`/signin?returnTo=${encodeURIComponent("/account/subscription")}`} />}>
        <div class="px-4 py-6">
          <h1 class="text-3xl font-black">Your subscription</h1>
          <Show when={error()}>
            <div class="mt-4"><Alert variant="danger">{error()}</Alert></div>
          </Show>
          <Show
            when={state()?.subscription}
            fallback={
              <Card class="mt-6">
                <h2 class="text-lg font-semibold">No current subscription</h2>
                <a class="mt-4 inline-flex" href="/pricing">
                  <Button>View plans</Button>
                </a>
              </Card>
            }
          >
            {(subscription) => (
              <div class="mt-6 grid gap-4 lg:grid-cols-2">
                <Card>
                  <h2 class="text-lg font-semibold">{subscription().productName}</h2>
                  <p class="mt-2 text-[var(--text-muted)]">Status: {subscription().status}</p>
                  <p class="text-[var(--text-muted)]">Renews through {new Date(subscription().currentPeriodEnd).toLocaleDateString()}.</p>
                  <div class="mt-4 flex flex-wrap gap-2">
                    <Button variant="secondary" loading={pending() === "portal"} onClick={() => action("portal", async () => openBillingUrl((await createBillingPortal()).url))}>Portal</Button>
                    <Show
                      when={subscription().cancelAtPeriodEnd}
                      fallback={<Button variant="danger" loading={pending() === "cancel"} onClick={() => action("cancel", () => cancelSubscription())}>Cancel</Button>}
                    >
                      <Button loading={pending() === "resume"} onClick={() => action("resume", resumeSubscription)}>Resume</Button>
                    </Show>
                  </div>
                </Card>
                <Card>
                  <h2 class="text-lg font-semibold">Change plan</h2>
                  <div class="mt-4 grid gap-2">
                    <For each={(plans()?.products ?? []).filter((plan) => plan.id !== subscription().productId)}>
                      {(plan) => (
                        <Button variant="secondary" disabled={Boolean(pending())} fullWidth onClick={() => action(plan.id, () => changePlan({ planId: plan.id }))}>
                          <span class="flex w-full items-center justify-between gap-3">
                            <span>{plan.name}</span>
                            <span>{plan.priceLabel}</span>
                          </span>
                        </Button>
                      )}
                    </For>
                  </div>
                </Card>
              </div>
            )}
          </Show>
        </div>
      </Show>
    </Show>
  );
}
