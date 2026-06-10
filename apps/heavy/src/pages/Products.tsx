import { For, Show, createResource, createSignal } from 'solid-js';
import { Card, CardBody, CardTitle } from 'components';
import { createProductCheckout, getBillingProducts } from '../lib/billing';
import { openBillingUrl } from '../lib/openBilling';

export default function Products() {
  const [catalog] = createResource(() => getBillingProducts('catalog'));
  const [pending, setPending] = createSignal<string>();
  const [error, setError] = createSignal('');
  const buy = async (productId: string) => {
    setPending(productId);
    setError('');
    try {
      const session = await createProductCheckout({ productIds: [productId] });
      await openBillingUrl(session.url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to start checkout.');
    } finally {
      setPending();
    }
  };
  return <div class="px-4 py-6">
    <h1 class="text-3xl font-black">Products</h1>
    <p class="mt-2 text-base-content/60">One-time products available through secure checkout.</p>
    <Show when={error()}><div class="alert alert-error mt-4">{error()}</div></Show>
    <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <For each={catalog()?.products ?? []}>{(product) =>
        <Card class="bg-base-100 shadow"><CardBody>
          <CardTitle>{product.name}</CardTitle>
          <p>{product.description}</p><strong class="text-xl">{product.priceLabel}</strong>
          <button class="btn btn-primary mt-3" disabled={Boolean(pending())} onClick={() => buy(product.id)}>
            {pending() === product.id ? 'Opening...' : product.ctaLabel}
          </button>
        </CardBody></Card>}
      </For>
    </div>
  </div>;
}
