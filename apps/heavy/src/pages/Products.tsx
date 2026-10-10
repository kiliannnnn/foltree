import { For, Show, createResource, createSignal } from "solid-js";
import { Alert, Button, Card } from "@galaxy/ui";
import { createProductCheckout, getBillingProducts } from "../lib/billing";
import { openBillingUrl } from "../lib/openBilling";

export default function Products() {
  const [catalog] = createResource(() => getBillingProducts("catalog"));
  const [pending, setPending] = createSignal<string>();
  const [error, setError] = createSignal("");

  const buy = async (productId: string) => {
    setPending(productId);
    setError("");
    try {
      const session = await createProductCheckout({ productIds: [productId] });
      await openBillingUrl(session.url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to start checkout.");
    } finally {
      setPending();
    }
  };

  return (
    <div class="px-4 py-6">
      <h1 class="text-3xl font-black">Products</h1>
      <p class="mt-2 text-[var(--text-muted)]">One-time products available through secure checkout.</p>
      <Show when={error()}>
        <div class="mt-4"><Alert variant="danger">{error()}</Alert></div>
      </Show>
      <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <For each={catalog()?.products ?? []}>
          {(product) => (
            <Card>
              <h2 class="text-lg font-semibold">{product.name}</h2>
              <p class="mt-2 text-[var(--text-muted)]">{product.description}</p>
              <strong class="mt-3 block text-xl">{product.priceLabel}</strong>
              <Button class="mt-4" disabled={Boolean(pending())} loading={pending() === product.id} onClick={() => buy(product.id)}>
                {pending() === product.id ? "Opening..." : product.ctaLabel}
              </Button>
            </Card>
          )}
        </For>
      </div>
    </div>
  );
}
