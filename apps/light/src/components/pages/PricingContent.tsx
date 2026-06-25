import { createResource, createMemo, For, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { getLangFromPathname, useTranslatedPath } from "~/i18n/utils";
import { fetchBillingProducts } from "~/lib/billing/client";
import type { BillingProductView } from "~/lib/billing/types";
import { PANEL_DASHED } from "~/lib/styles";
import { CheckoutCard } from "~/components/billing/CheckoutCard";

const copyByLang = {
	en: {
		title: "Simple pricing",
		heading: "Choose the plan that fits your needs.",
		introduction: "Start with the option that works for you today. Upgrade or adjust your plan as your needs change.",
		subscription: "Subscription",
		plan: "Plan",
		description: "A flexible option with everything you need to get started.",
		helper: "You will review the total before completing payment.",
		choosePlan: "Choose plan",
		startTrial: "Start free trial",
		fallbackFeatures: ["Simple, secure checkout", "Manage billing from your account", "Confirmation sent by email"],
		seatFeature: "Flexible seats for your team",
		included: "Included",
		notIncluded: "Not included",
		emptyTitle: "Plans are coming soon",
		emptyText: "We are preparing our plans. Please check back shortly for more details.",
		secureTitle: "Secure payments",
		secureText: "Checkout is handled by a trusted payment provider.",
		billingTitle: "Clear billing",
		billingText: "Review the full amount before confirming your purchase.",
		helpTitle: "Need help?",
		contact: "Contact us",
		helpText: "with any questions.",
	},
	fr: {
		title: "Tarifs simples",
		heading: "Choisissez l’offre adaptée à vos besoins.",
		introduction: "Commencez avec l’option qui vous convient aujourd’hui, puis faites évoluer votre offre selon vos besoins.",
		subscription: "Abonnement",
		plan: "Offre",
		description: "Une option flexible avec tout ce dont vous avez besoin pour commencer.",
		helper: "Vous pourrez vérifier le montant total avant de confirmer le paiement.",
		choosePlan: "Choisir cette offre",
		startTrial: "Commencer l’essai gratuit",
		fallbackFeatures: ["Paiement simple et sécurisé", "Gestion de la facturation depuis votre compte", "Confirmation envoyée par e-mail"],
		seatFeature: "Nombre de places adaptable à votre équipe",
		included: "Inclus",
		notIncluded: "Non inclus",
		emptyTitle: "Les offres arrivent bientôt",
		emptyText: "Nous préparons nos offres. Revenez bientôt pour découvrir les détails.",
		secureTitle: "Paiements sécurisés",
		secureText: "Le paiement est traité par un prestataire de confiance.",
		billingTitle: "Facturation claire",
		billingText: "Vérifiez le montant total avant de confirmer votre achat.",
		helpTitle: "Besoin d’aide ?",
		contact: "Contactez-nous",
		helpText: "pour toute question.",
	},
	es: {
		title: "Precios simples",
		heading: "Elige el plan que mejor se adapta a tus necesidades.",
		introduction: "Empieza con la opción que te conviene hoy y ajusta tu plan a medida que cambien tus necesidades.",
		subscription: "Suscripción",
		plan: "Plan",
		description: "Una opción flexible con todo lo necesario para empezar.",
		helper: "Podrás revisar el importe total antes de completar el pago.",
		choosePlan: "Elegir plan",
		startTrial: "Iniciar prueba gratuita",
		fallbackFeatures: ["Pago sencillo y seguro", "Gestión de facturación desde tu cuenta", "Confirmación por correo electrónico"],
		seatFeature: "Plazas flexibles para tu equipo",
		included: "Incluido",
		notIncluded: "No incluido",
		emptyTitle: "Los planes estarán disponibles pronto",
		emptyText: "Estamos preparando nuestros planes. Vuelve pronto para conocer los detalles.",
		secureTitle: "Pagos seguros",
		secureText: "El pago se procesa mediante un proveedor de confianza.",
		billingTitle: "Facturación clara",
		billingText: "Revisa el importe total antes de confirmar tu compra.",
		helpTitle: "¿Necesitas ayuda?",
		contact: "Contáctanos",
		helpText: "si tienes alguna pregunta.",
	},
	ja: {
		title: "シンプルな料金",
		heading: "ニーズに合ったプランをお選びください。",
		introduction: "今のニーズに合うプランから始め、必要に応じてアップグレードや変更ができます。",
		subscription: "サブスクリプション",
		plan: "プラン",
		description: "始めるために必要な機能を備えた柔軟なプランです。",
		helper: "お支払いを完了する前に合計金額を確認できます。",
		choosePlan: "プランを選択",
		startTrial: "無料トライアルを開始",
		fallbackFeatures: ["シンプルで安全な決済", "アカウントから請求を管理", "確認メールを送信"],
		seatFeature: "チーム人数に合わせた柔軟な席数",
		included: "含まれます",
		notIncluded: "含まれません",
		emptyTitle: "プランは近日公開予定です",
		emptyText: "現在プランを準備しています。詳細はもうしばらくお待ちください。",
		secureTitle: "安全な支払い",
		secureText: "信頼できる決済プロバイダーが処理します。",
		billingTitle: "分かりやすい請求",
		billingText: "購入を確定する前に合計金額を確認できます。",
		helpTitle: "お困りですか？",
		contact: "お問い合わせ",
		helpText: "からご質問ください。",
	},
};

const presentationMetadataKeys = new Set(["surface", "placement", "kind", "featured", "sort", "order", "cta", "badge", "features"]);

function humanizeMetadataKey(key: string) {
	return key
		.replace(/[_-]+/g, " ")
		.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
		.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function PricingContent() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const translatePath = useTranslatedPath(lang);
	const copy = copyByLang[lang];

	function formatMetadataValue(value: string | number | boolean) {
		if (typeof value === "boolean") return value ? copy.included : copy.notIncluded;
		if (typeof value === "number") return new Intl.NumberFormat(lang).format(value);
		return value;
	}

	function getFeatures(product: BillingProductView) {
		const configured = product.metadata.features;
		const features: string[] = [];
		if (typeof configured === "string") {
			features.push(...configured.split("|").map((feature) => feature.trim()).filter(Boolean));
		}

		for (const [key, value] of Object.entries(product.metadata)) {
			if (presentationMetadataKeys.has(key.toLowerCase())) continue;
			features.push(`${humanizeMetadataKey(key)}: ${formatMetadataValue(value)}`);
		}

		if (features.length > 0) return features;
		return product.seatBased ? [copy.seatFeature, ...copy.fallbackFeatures.slice(1)] : copy.fallbackFeatures;
	}

	const [pricingProducts] = createResource(() => fetchBillingProducts("pricing"));

	const orderedProducts = createMemo(() => {
		const products = pricingProducts() ?? [];
		return [...products].sort((left, right) => {
			const leftAmount = left.priceAmount ?? Number.POSITIVE_INFINITY;
			const rightAmount = right.priceAmount ?? Number.POSITIVE_INFINITY;
			if (leftAmount !== rightAmount) return leftAmount - rightAmount;
			return left.name.localeCompare(right.name, lang);
		});
	});

	// Pick a column layout that divides the card count evenly at every breakpoint,
	// so a row is never left with empty slots whatever the screen width. Cards stay
	// narrow & centred while stacked, then fan out to the full grid. Literal class
	// strings (not interpolated) so Tailwind's JIT can see them.
	const gridClass = createMemo(() => {
		const base = "mx-auto mt-12 grid gap-6";
		switch (orderedProducts().length) {
			case 1: return `${base} max-w-xl`;
			case 2: return `${base} max-w-md sm:max-w-3xl sm:grid-cols-2`;
			case 3: return `${base} max-w-md lg:max-w-6xl lg:grid-cols-3`;
			case 4: return `${base} max-w-md sm:max-w-3xl sm:grid-cols-2 xl:max-w-6xl xl:grid-cols-4`;
			default: return `${base} max-w-md sm:max-w-3xl sm:grid-cols-2 lg:max-w-6xl lg:grid-cols-3`;
		}
	});

	// Distinct gradient per card (cycled), independent of the featured highlight.
	const TONES = ["primary", "info", "success", "warning", "accent", "secondary"] as const;

	return (
		<section class="relative overflow-hidden">
			<div
				class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.16),transparent_32%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.12),transparent_30%)]"
				aria-hidden="true"
			/>
			<div class="container relative mx-auto px-6 py-14 sm:py-20">
				<div class="mx-auto max-w-3xl text-center">
					<p class="text-sm font-bold uppercase tracking-[0.3em] text-primary">{copy.title}</p>
					<h1 class="mt-4 text-4xl font-black tracking-tight sm:text-6xl">{copy.heading}</h1>
					<p class="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--text-muted)]">{copy.introduction}</p>
				</div>

				<Show
					when={orderedProducts().length > 0}
					fallback={
						<div class={`${PANEL_DASHED} mx-auto mt-12 max-w-2xl p-8 text-center shadow-lg`}>
							<h2 class="text-xl font-bold">{copy.emptyTitle}</h2>
							<p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">{copy.emptyText}</p>
						</div>
					}
				>
					<div class={gridClass()}>
						<For each={orderedProducts()}>
							{(product, index) => (
								<CheckoutCard
									title={product.name}
									price={product.priceLabel}
									kind={product.kind}
									eyebrow={product.recurring ? copy.subscription : copy.plan}
									description={product.description ?? copy.description}
									features={getFeatures(product)}
									buttonLabel={
										typeof product.metadata.cta === "string" ? product.ctaLabel : product.trialLabel ? copy.startTrial : copy.choosePlan
									}
									helper={copy.helper}
									metadata={product.metadata}
									productIds={product.checkoutProductIds}
									showProductInput={false}
									showSeats={product.seatBased}
									featured={product.featured}
									trialLabel={product.trialLabel}
									tone={TONES[index() % TONES.length]}
								/>
							)}
						</For>
					</div>
				</Show>

				<div class="mx-auto mt-12 grid max-w-4xl gap-4 border-t border-[var(--border)] pt-8 text-center sm:grid-cols-3">
					<div>
						<p class="font-semibold">{copy.secureTitle}</p>
						<p class="mt-1 text-sm text-[var(--text-muted)]">{copy.secureText}</p>
					</div>
					<div>
						<p class="font-semibold">{copy.billingTitle}</p>
						<p class="mt-1 text-sm text-[var(--text-muted)]">{copy.billingText}</p>
					</div>
					<div>
						<p class="font-semibold">{copy.helpTitle}</p>
						<p class="mt-1 text-sm text-[var(--text-muted)]">
							<a href={translatePath("contact", lang)} class="text-[var(--text-link)] hover:underline">
								{copy.contact}
							</a>{" "}
							{copy.helpText}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}

export default PricingContent;
