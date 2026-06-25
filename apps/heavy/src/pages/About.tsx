import { Component, Show, createResource, createSignal } from "solid-js";
import { Avatar, Alert, Button, Card, Input } from "@galaxy/ui";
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
      <h1 class="mb-4 text-2xl font-bold">{t("about.title")}</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="col-span-1">
          <div class="flex flex-col items-center text-center">
            <Avatar name="Galaxy" size="xl" />
            <h2 class="mt-3 text-lg font-semibold">{t("about.card.name")}</h2>
            <p class="mt-2 text-sm text-[var(--text-muted)]">{t("about.card.description")}</p>
            <Button class="mt-4" size="sm">{t("about.card.getStarted")}</Button>
          </div>
        </Card>

        <div class="grid gap-4 md:col-span-2">
          <Card>
            <h2 class="text-lg font-semibold">{t("about.mission.title")}</h2>
            <p class="mt-2 text-[var(--text-muted)]">{t("about.mission.description")}</p>
          </Card>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <h2 class="text-lg font-semibold">{t("about.features.title")}</h2>
              <ul class="mt-2 space-y-2 text-sm text-[var(--text-muted)]">
                <li>• {t("about.features.items.1")}</li>
                <li>• {t("about.features.items.2")}</li>
                <li>• {t("about.features.items.3")}</li>
              </ul>
            </Card>

            <Card>
              <h2 class="text-lg font-semibold">{t("about.contributors.title")}</h2>
              <div class="mt-3 flex items-center gap-2">
                <Avatar name="A" size="sm" />
                <Avatar name="B" size="sm" />
                <Avatar name="C" size="sm" />
                <span class="text-sm text-[var(--text-muted)]">{t("about.contributors.andYou")}</span>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <Show when={tips()?.products[0]}>
        {(product) => (
          <Card class="mt-4">
            <h2 class="text-lg font-semibold">{t("about.support.title")}</h2>
            <p class="mt-2 text-[var(--text-muted)]">{t("about.support.description")}</p>
            <div class="mt-4 flex flex-wrap items-end gap-3">
              <Input
                type="number"
                label={`${t("about.support.amountLabel")} (${product().priceCurrency ?? "EUR"})`}
                min={(product().customPrice?.minimumAmount ?? 100) / 100}
                max={product().customPrice?.maximumAmount ? product().customPrice!.maximumAmount! / 100 : undefined}
                step="0.01"
                value={amount()}
                onInput={(event) => setAmount(event.currentTarget.valueAsNumber)}
              />
              <Button onClick={tip}>{t("about.support.button")}</Button>
            </div>
            <Show when={tipError()}>
              <div class="mt-3">
                <Alert variant="danger">{tipError()}</Alert>
              </div>
            </Show>
          </Card>
        )}
      </Show>
    </div>
  );
};

export default About;
