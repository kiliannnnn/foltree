import { useLocation } from "@solidjs/router";
import { Badge, Button, Input } from "@galaxy/ui";
import { getLangFromPathname, useTranslatedPath } from "~/i18n/utils";

export interface CheckoutCardProps {
	title: string;
	price: string;
	kind: string;
	description: string;
	features?: string[];
	paramName?: "items" | "products";
	placeholder?: string;
	buttonLabel?: string;
	helper?: string;
	metadata?: Record<string, string | number | boolean>;
	showSeats?: boolean;
	seatPlaceholder?: string;
	productIds?: string[];
	showProductInput?: boolean;
	tone?: "primary" | "secondary" | "accent" | "info" | "success" | "warning";
	featured?: boolean;
	eyebrow?: string;
	trialLabel?: string;
}

const copyByLang = {
	en: {
		popular: "Most popular",
		seatsHint: "Choose the number of seats before checkout.",
		checkoutHint: "Secure checkout with confirmation by email.",
		productReference: "Product reference",
		seats: "Number of seats",
	},
	fr: {
		popular: "Le plus populaire",
		seatsHint: "Choisissez le nombre de places avant le paiement.",
		checkoutHint: "Paiement sécurisé avec confirmation par e-mail.",
		productReference: "Référence du produit",
		seats: "Nombre de places",
	},
	es: {
		popular: "Más popular",
		seatsHint: "Elige el número de plazas antes del pago.",
		checkoutHint: "Pago seguro con confirmación por correo electrónico.",
		productReference: "Referencia del producto",
		seats: "Número de plazas",
	},
	ja: {
		popular: "人気",
		seatsHint: "お支払い前に席数を選択してください。",
		checkoutHint: "安全な決済後、確認メールをお送りします。",
		productReference: "商品参照",
		seats: "席数",
	},
};

// Six visually distinct gradients so adjacent / cycled cards never share a ribbon.
const toneMap: Record<string, string> = {
	primary: "from-[var(--accent)] via-[var(--info)] to-[var(--success)]",
	info: "from-[var(--info)] via-[var(--success)] to-[var(--accent)]",
	success: "from-[var(--success)] via-[var(--warning)] to-[var(--accent)]",
	warning: "from-[var(--warning)] via-[var(--danger)] to-[var(--accent)]",
	accent: "from-[var(--accent)] via-[var(--warning)] to-[var(--danger)]",
	secondary: "from-[var(--info)] via-[var(--accent)] to-[var(--warning)]",
};

export function CheckoutCard(props: CheckoutCardProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const translatePath = useTranslatedPath(lang);
	const copy = copyByLang[lang];

	const features = props.features ?? [];
	const paramName = props.paramName ?? "products";
	const placeholder = props.placeholder ?? "prod_...";
	const buttonLabel = props.buttonLabel ?? "Choose this option";
	const metadata = props.metadata ?? {};
	const showSeats = props.showSeats ?? false;
	const seatPlaceholder = props.seatPlaceholder ?? "1";
	const productIds = props.productIds ?? [];
	const showProductInput = props.showProductInput ?? true;
	const tone = props.tone ?? "primary";
	const featured = props.featured ?? false;

	const checkoutAction = "/api/billing/checkout";
	const metadataValue = JSON.stringify(metadata);
	const accentClass = toneMap[tone] ?? toneMap.primary;

	return (
		<article
			class={`relative flex h-full flex-col overflow-hidden rounded-3xl border bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${featured ? "border-[var(--accent)] shadow-xl" : "border-[var(--border)] shadow-lg"}`}
		>
			<div class={`absolute inset-x-0 top-0 h-1 bg-linear-to-r ${accentClass}`} />
			<div class="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[var(--accent-subtle)] blur-3xl" aria-hidden="true" />

			<div class="relative flex h-full flex-col p-6 sm:p-7">
				<div class="flex items-center justify-between gap-3">
					<span class="text-xs font-bold uppercase tracking-[0.22em] text-[var(--text-subtle)]">{props.eyebrow ?? props.kind}</span>
					<div class="flex flex-wrap justify-end gap-2">
						{props.trialLabel && <Badge variant="success">{props.trialLabel}</Badge>}
						{featured && <Badge>{copy.popular}</Badge>}
					</div>
				</div>

				<div class="mt-5">
					<h2 class="text-2xl font-black tracking-tight text-[var(--text)]">{props.title}</h2>
					<p class="mt-3 min-h-12 text-sm leading-6 text-[var(--text-muted)]">{props.description}</p>
				</div>

				<div class="mt-6 border-y border-[var(--border)] py-5">
					<div class="text-3xl font-black tracking-tight text-[var(--text)] sm:text-4xl">{props.price}</div>
					<p class="mt-1 text-xs text-[var(--text-subtle)]">{showSeats ? copy.seatsHint : copy.checkoutHint}</p>
				</div>

				{features.length > 0 && (
					<ul class="mt-6 flex-1 space-y-3 text-sm text-[var(--text-muted)]">
						{features.map((feature) => (
							<li class="flex items-start gap-3">
								<span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--success-subtle)] text-[var(--success)]">
									<svg viewBox="0 0 20 20" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
										<path d="m4 10 4 4 8-8" />
									</svg>
								</span>
								<span>{feature}</span>
							</li>
						))}
					</ul>
				)}

				<form method="get" action={checkoutAction} class="mt-7 space-y-4">
					<input type="hidden" name="metadata" value={metadataValue} />
					<input type="hidden" name="successUrl" value={translatePath("success", lang)} />
					{productIds.map((productId) => (
						<input type="hidden" name="products" value={productId} />
					))}

					{showProductInput && <Input name={paramName} type="text" label={copy.productReference} placeholder={placeholder} autocomplete="off" />}

					{showSeats && <Input name="seats" type="number" min="1" step="1" value="1" placeholder={seatPlaceholder} label={copy.seats} />}

					<Button type="submit" variant={featured ? "primary" : "secondary"} fullWidth>
						{buttonLabel}
					</Button>
				</form>

				{props.helper && <p class="mt-3 text-center text-xs leading-5 text-[var(--text-subtle)]">{props.helper}</p>}
			</div>
		</article>
	);
}

export default CheckoutCard;
