import { useLocation } from "@solidjs/router";
import { Button, Input } from "@galaxy/ui";
import { getLangFromPathname, useTranslatedPath } from "~/i18n/utils";
import type { BillingProductView } from "~/lib/billing/types";

export interface TipCardProps {
	product: BillingProductView;
}

const copyByLang = {
	en: {
		eyebrow: "Support the project",
		title: "Enjoying Astronomia?",
		message: "If this template saved you time or helped with a project, you can leave a small tip to support its continued development.",
		optional: "Optional, appreciated, and starting from",
		amount: "Choose an amount",
		button: "Leave a tip",
		secure: "Secure checkout powered by",
		provider: "the billing provider",
	},
	fr: {
		eyebrow: "Soutenir le projet",
		title: "Astronomia vous est utile ?",
		message: "Si ce modèle vous a fait gagner du temps ou vous a aidé dans un projet, vous pouvez laisser un pourboire pour soutenir son développement.",
		optional: "Facultatif, apprécié, et à partir de",
		amount: "Choisissez un montant",
		button: "Laisser un pourboire",
		secure: "Paiement sécurisé par",
		provider: "le prestataire de paiement",
	},
	es: {
		eyebrow: "Apoya el proyecto",
		title: "¿Te resulta útil Astronomia?",
		message: "Si esta plantilla te ha ahorrado tiempo o te ha ayudado en un proyecto, puedes dejar una propina para apoyar su desarrollo.",
		optional: "Opcional, agradecida y desde",
		amount: "Elige un importe",
		button: "Dejar una propina",
		secure: "Pago seguro mediante",
		provider: "el proveedor de pagos",
	},
	ja: {
		eyebrow: "プロジェクトを支援",
		title: "Astronomiaは役に立ちましたか？",
		message: "このテンプレートが時間の節約やプロジェクトの助けになった場合は、継続的な開発を支援するためにチップを送ることができます。",
		optional: "任意で、次の金額から支援できます：",
		amount: "金額を選択",
		button: "チップを送る",
		secure: "安全な決済：",
		provider: "決済プロバイダー",
	},
};

export function TipCard(props: TipCardProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const translatePath = useTranslatedPath(lang);
	const copy = copyByLang[lang];
	const { product } = props;

	const customPrice = product.customPrice;
	const currency = product.priceCurrency ?? "EUR";
	const minimumAmount = (customPrice?.minimumAmount ?? 100) / 100;
	const maximumAmount = customPrice?.maximumAmount ? customPrice.maximumAmount / 100 : undefined;
	const presetAmount = (customPrice?.presetAmount ?? Math.max(customPrice?.minimumAmount ?? 100, 500)) / 100;
	const currencySymbol =
		new Intl.NumberFormat(lang, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
			.formatToParts(0)
			.find((part) => part.type === "currency")?.value ?? currency;

	return (
		<aside id="support" class="scroll-mt-8 overflow-hidden rounded-3xl border border-[var(--accent-border)] bg-[var(--surface)] shadow-xl">
			<div class="grid lg:grid-cols-[1fr_0.8fr]">
				<div class="relative overflow-hidden p-6 sm:p-8">
					<div class="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[var(--accent-subtle)] blur-3xl" aria-hidden="true" />
					<div class="relative">
						<p class="text-xs font-bold uppercase tracking-[0.28em] text-[var(--accent)]">{copy.eyebrow}</p>
						<h2 class="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{copy.title}</h2>
						<p class="mt-3 max-w-xl leading-7 text-[var(--text-muted)]">{copy.message}</p>
						<p class="mt-4 text-sm text-[var(--text-subtle)]">
							{copy.optional} {currencySymbol}{minimumAmount}.
						</p>
					</div>
				</div>

				<form
					method="get"
					action="/api/billing/checkout"
					class="flex flex-col justify-center border-t border-[var(--border)] bg-[var(--surface-sunken)] p-6 sm:p-8 lg:border-l lg:border-t-0"
				>
					<input type="hidden" name="products" value={product.id} />
					<input type="hidden" name="metadata" value='{"surface":"tip"}' />
					<input type="hidden" name="successUrl" value={translatePath("success", lang)} />
					<Input
						id="tip-amount"
						name="amount"
						type="number"
						label={copy.amount}
						leading={<span class="font-semibold text-[var(--text-subtle)]">{currencySymbol}</span>}
						min={minimumAmount}
						max={maximumAmount}
						step="0.01"
						value={presetAmount}
						required
					/>
					<Button type="submit" class="mt-4">
						{copy.button}
					</Button>
					<p class="mt-3 text-center text-xs text-[var(--text-subtle)]">
						{copy.secure} {product.priceCurrency ? "Polar" : copy.provider}.
					</p>
				</form>
			</div>
		</aside>
	);
}

export default TipCard;
