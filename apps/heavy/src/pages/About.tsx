import { Component, Show, createResource, createSignal } from "solid-js";
import { Card, CardBody, CardTitle, Avatar, Button } from "components";
import { t } from "../i18n";
import { createTipCheckout, getBillingProducts } from "../lib/billing";
import { openBillingUrl } from "../lib/openBilling";

export const About: Component = () => {
  const [tips] = createResource(() => getBillingProducts("tip"));
  const [amount, setAmount] = createSignal(5);
  const [tipError, setTipError] = createSignal("");
  const tip = async () => {
    const product = tips()?.products[0];
    if (!product) return;
    setTipError("");
    try {
      const session = await createTipCheckout({
        productId: product.id,
        amount: Math.round(amount() * 100),
      });
      await openBillingUrl(session.url);
    } catch (error) {
      setTipError(error instanceof Error ? error.message : "Unable to create tip checkout.");
    }
  };
  return (
    <div class="px-4 py-6">
      <h1 class="text-2xl font-bold mb-4">{t('about.title')}</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="bg-base-100 shadow col-span-1">
          <CardBody class="items-center text-center">
            <Avatar class="w-24 h-24 mb-3" />
            <h2 class="text-lg font-semibold">{t('about.card.name')}</h2>
            <p class="text-sm text-base-content/70 mt-2">{t('about.card.description')}</p>

            <Button class="btn-sm btn-primary mt-4">{t('about.card.getStarted')}</Button>
          </CardBody>
        </Card>

        <div class="md:col-span-2 grid gap-4">
          <Card class="bg-base-100 shadow">
            <CardBody>
              <CardTitle>{t('about.mission.title')}</CardTitle>
              <p class="text-base-content/70">{t('about.mission.description')}</p>
            </CardBody>
          </Card>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card class="bg-base-100 shadow">
              <CardBody>
                <CardTitle>{t('about.features.title')}</CardTitle>
                <ul class="mt-2 space-y-2 text-sm text-base-content/70">
                  <li>• {t('about.features.items.1')}</li>
                  <li>• {t('about.features.items.2')}</li>
                  <li>• {t('about.features.items.3')}</li>
                </ul>
              </CardBody>
            </Card>

            <Card class="bg-base-100 shadow">
              <CardBody>
                <CardTitle>{t('about.contributors.title')}</CardTitle>
                <div class="flex items-center gap-2 mt-2">
                  <Avatar class="w-8 h-8" />
                  <Avatar class="w-8 h-8" />
                  <Avatar class="w-8 h-8" />
                  <span class="text-sm text-base-content/70">{t('about.contributors.andYou')}</span>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
      <Show when={tips()?.products[0]}>{(product) =>
        <Card class="mt-4 bg-base-100 shadow">
          <CardBody>
            <CardTitle>Support Galaxy</CardTitle>
            <p class="text-base-content/70">Leave an optional anonymous tip through secure checkout.</p>
            <div class="mt-3 flex flex-wrap items-end gap-3">
              <label class="form-control"><span class="label-text">Amount ({product().priceCurrency ?? "EUR"})</span>
                <input class="input input-bordered" type="number"
                  min={(product().customPrice?.minimumAmount ?? 100) / 100}
                  max={product().customPrice?.maximumAmount ? product().customPrice!.maximumAmount! / 100 : undefined}
                  step="0.01" value={amount()} onInput={(event) => setAmount(event.currentTarget.valueAsNumber)} />
              </label>
              <button class="btn btn-primary" onClick={tip}>Leave a tip</button>
            </div>
            <Show when={tipError()}><div class="alert alert-error mt-3">{tipError()}</div></Show>
          </CardBody>
        </Card>}
      </Show>
    </div>
  );
};

export default About;
