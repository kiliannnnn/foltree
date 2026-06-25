import { createResource, createSignal, For, Show } from "solid-js";
import browser from "webextension-polyfill";
import { Alert, Badge, Button, Card, Icon, Input, ThemeToggle } from "@galaxy/ui";
import { extensionSupabase } from "../../lib/auth";
import {
  cancelSubscription, changePlan, createPortal, createTipCheckout,
  getBillingProducts, getSubscription, resumeSubscription, subscribe,
} from "../../lib/billing";

async function open(url: string) {
  await browser.tabs.create({ url });
}

export default function App() {
  const [session, { refetch: refetchSession }] = createResource(async () =>
    (await extensionSupabase?.auth.getSession())?.data.session ?? null);
  const [plans] = createResource(() => getBillingProducts("pricing"));
  const [tips] = createResource(() => getBillingProducts("tip"));
  const [subscription, { refetch: refetchSubscription }] = createResource(
    () => session()?.access_token,
    () => getSubscription(),
  );
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [tipAmount, setTipAmount] = createSignal(1);
  const [pending, setPending] = createSignal("");
  const [error, setError] = createSignal("");

  const run = async (name: string, action: () => Promise<unknown>, refresh = false) => {
    setPending(name); setError("");
    try {
      await action();
      if (refresh) await refetchSubscription();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The request failed.");
    } finally {
      setPending("");
    }
  };
  const login = () => run("login", async () => {
    if (!extensionSupabase) throw new Error("Supabase is not configured.");
    const { error } = await extensionSupabase.auth.signInWithPassword({ email: email(), password: password() });
    if (error) throw error;
    await refetchSession();
  });
  const logout = () => run("logout", async () => {
    await extensionSupabase?.auth.signOut();
    await refetchSession();
  });

  return <main class="options">
    <header class="options-head">
      <span class="options-mark" aria-hidden="true"><Icon name="galaxy" class="w-9 h-9" /></span>
      <div class="options-title">
        <h1>Galaxy Extension</h1>
        <p>Account and billing are shared with Galaxy applications.</p>
      </div>
      <ThemeToggle />
    </header>

    <Show when={error()}><Alert variant="danger">{error()}</Alert></Show>

    <Card class="options-section" padding="lg">
      <h2>Account</h2>
      <Show when={session()} fallback={<div class="options-form">
        <Input type="email" label="Email" placeholder="you@example.com" value={email()} onInput={(event) => setEmail(event.currentTarget.value)} />
        <Input type="password" label="Password" placeholder="••••••••" value={password()} onInput={(event) => setPassword(event.currentTarget.value)} />
        <Button onClick={login} loading={pending() === "login"} disabled={Boolean(pending())}>Sign in</Button>
      </div>}>{(value) => <div class="options-row">
        <div class="options-stack">
          <strong>{value().user.email}</strong>
          <Badge variant="success">Signed in</Badge>
        </div>
        <Button variant="secondary" onClick={logout} loading={pending() === "logout"}>Sign out</Button>
      </div>}
      </Show>
    </Card>

    <Card class="options-section" padding="lg">
      <h2>Pricing</h2>
      <p class="options-muted">Subscriptions require your Galaxy account.</p>
      <div class="options-grid">
        <For each={plans()?.products ?? []}>{(plan) =>
          <Card class="options-product" padding="md" elevation="sm">
            <div class="options-stack">
              <strong>{plan.name}</strong>
              <small class="options-muted">{plan.description}</small>
              <span class="options-price">{plan.priceLabel}</span>
            </div>
            <Button disabled={Boolean(pending()) || !session()} loading={pending() === plan.id}
              onClick={() => run(plan.id, async () => open((await subscribe({ planId: plan.id })).url))}>{plan.ctaLabel}</Button>
          </Card>}
        </For>
      </div>
    </Card>

    <Show when={session()}>
      <Card class="options-section" padding="lg">
        <h2>Current subscription</h2>
        <Show when={subscription()?.subscription} fallback={<p class="options-muted">No current subscription.</p>}>{(current) => <>
          <div class="options-row">
            <div class="options-stack">
              <strong>{current().productName}</strong>
              <Badge variant={current().cancelAtPeriodEnd ? "warning" : "success"}>{current().status}</Badge>
              <small class="options-muted">Period ends {new Date(current().currentPeriodEnd).toLocaleDateString()}</small>
            </div>
            <div class="options-actions">
              <Button variant="secondary" onClick={() => run("portal", async () => open((await createPortal()).url))} loading={pending() === "portal"}>Portal</Button>
              <Show when={current().cancelAtPeriodEnd}
                fallback={<Button variant="danger" onClick={() => run("cancel", cancelSubscription, true)} loading={pending() === "cancel"}>Cancel</Button>}>
                <Button onClick={() => run("resume", resumeSubscription, true)} loading={pending() === "resume"}>Resume</Button>
              </Show>
            </div>
          </div>
          {/* Switching plans only makes sense with an active subscription. */}
          <Show when={(plans()?.products ?? []).filter((plan) => plan.id !== current().productId).length > 0}>
            <div class="options-foot">
              <small class="options-muted">Switch plan</small>
              <div class="options-actions options-switch">
                <For each={(plans()?.products ?? []).filter((plan) => plan.id !== current().productId)}>{(plan) =>
                  <Button variant="ghost" size="sm" onClick={() => run(plan.id, () => changePlan({ planId: plan.id }), true)} loading={pending() === plan.id}>Change to {plan.name}</Button>}
                </For>
              </div>
            </div>
          </Show>
        </>}
        </Show>
      </Card>
    </Show>

    <Show when={tips()?.products[0]}>{(tipProduct) =>
      <Card class="options-section" padding="lg">
        <h2>Leave a tip</h2>
        <div class="options-form options-form-inline">
          <Input type="number" label="Amount" min={(tipProduct().customPrice?.minimumAmount ?? 100) / 100}
            step="0.01" value={tipAmount()} onInput={(event) => setTipAmount(event.currentTarget.valueAsNumber)} />
          <Button onClick={() => run("tip", async () => open((await createTipCheckout({
            productId: tipProduct().id, amount: Math.round(tipAmount() * 100),
          })).url))} loading={pending() === "tip"}>Tip anonymously</Button>
        </div>
      </Card>}
    </Show>
  </main>;
}
