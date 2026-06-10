import { createResource, createSignal, For, Show } from "solid-js";
import browser from "webextension-polyfill";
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
  const [tipAmount, setTipAmount] = createSignal(5);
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
    <header><h1>Galaxy Extension Options</h1><p>Account and billing are shared with Galaxy applications.</p></header>
    <Show when={error()}><p class="error">{error()}</p></Show>

    <section class="billing"><h2>Account</h2>
      <Show when={session()} fallback={<div class="form-grid">
        <input type="email" placeholder="Email" value={email()} onInput={(event) => setEmail(event.currentTarget.value)} />
        <input type="password" placeholder="Password" value={password()} onInput={(event) => setPassword(event.currentTarget.value)} />
        <button onClick={login} disabled={Boolean(pending())}>Sign in</button>
      </div>}>{(value) => <div class="setting"><span><strong>{value().user.email}</strong><small>Signed in</small></span>
        <button onClick={logout}>Sign out</button></div>}
      </Show>
    </section>

    <section class="billing"><h2>Pricing</h2><p>Subscriptions require your Galaxy account.</p>
      <div class="products"><For each={plans()?.products ?? []}>{(plan) =>
        <article class="product"><div><strong>{plan.name}</strong><small>{plan.description}</small><span>{plan.priceLabel}</span></div>
          <button disabled={Boolean(pending()) || !session()} onClick={() => run(plan.id, async () =>
            open((await subscribe({ planId: plan.id })).url))}>{plan.ctaLabel}</button></article>}
      </For></div>
    </section>

    <Show when={session()}><section class="billing"><h2>Current subscription</h2>
      <Show when={subscription()?.subscription} fallback={<p>No current subscription.</p>}>{(current) =>
        <article class="product"><div><strong>{current().productName}</strong><small>{current().status}</small>
          <span>Period ends {new Date(current().currentPeriodEnd).toLocaleDateString()}</span></div>
          <div class="actions">
            <button onClick={() => run("portal", async () => open((await createPortal()).url))}>Portal</button>
            <Show when={current().cancelAtPeriodEnd}
              fallback={<button onClick={() => run("cancel", cancelSubscription, true)}>Cancel</button>}>
              <button onClick={() => run("resume", resumeSubscription, true)}>Resume</button>
            </Show>
          </div></article>}
      </Show>
      <div class="products"><For each={(plans()?.products ?? []).filter((plan) => plan.id !== subscription()?.subscription?.productId)}>{(plan) =>
        <button onClick={() => run(plan.id, () => changePlan({ planId: plan.id }), true)}>Change to {plan.name}</button>}
      </For></div>
    </section></Show>

    <Show when={tips()?.products[0]}>{(tipProduct) => <section class="billing"><h2>Leave a tip</h2>
      <div class="form-grid"><input type="number" min={(tipProduct().customPrice?.minimumAmount ?? 100) / 100}
        step="0.01" value={tipAmount()} onInput={(event) => setTipAmount(event.currentTarget.valueAsNumber)} />
        <button onClick={() => run("tip", async () => open((await createTipCheckout({
          productId: tipProduct().id, amount: Math.round(tipAmount() * 100),
        })).url))}>Tip anonymously</button></div>
    </section>}</Show>
  </main>;
}
