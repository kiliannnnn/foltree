import { createSignal, For, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { Badge, Button } from "@galaxy/ui";
import { getLangFromPathname, useTranslatedPath } from "~/i18n/utils";
import type { BillingProductView } from "~/lib/billing/types";

export interface ProductCardProps {
	product: BillingProductView;
	typeLabel: string;
}

const copyByLang = {
	en: { featured: "Featured", fallback: "Available for secure online purchase.", buy: "Buy now", images: "images", showImage: "Show image" },
	fr: { featured: "À la une", fallback: "Disponible à l’achat en ligne sécurisé.", buy: "Acheter", images: "images", showImage: "Afficher l’image" },
	es: { featured: "Destacado", fallback: "Disponible para una compra segura en línea.", buy: "Comprar", images: "imágenes", showImage: "Mostrar imagen" },
	ja: { featured: "おすすめ", fallback: "安全にオンライン購入できます。", buy: "購入する", images: "画像", showImage: "画像を表示" },
};

export function ProductCard(props: ProductCardProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const translatePath = useTranslatedPath(lang);
	const copy = copyByLang[lang];
	const { product, typeLabel } = props;

	const metadataValue = JSON.stringify(product.metadata);
	const images = product.images.slice(0, 4);
	const [activeImageIndex, setActiveImageIndex] = createSignal(0);

	return (
		<article
			class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
		>
			<div class="relative aspect-square overflow-hidden bg-[var(--surface-sunken)]">
				<Show
					when={images.length > 0}
					fallback={
						<div class="flex h-full items-center justify-center bg-linear-to-br from-[var(--accent-subtle)] via-[var(--surface-sunken)] to-[var(--success-subtle)] text-[var(--text-subtle)]">
							<svg viewBox="0 0 24 24" class="h-16 w-16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
								<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" />
								<circle cx="9" cy="9" r="1.5" />
								<path d="m5 17 4.5-4.5 3 3 2-2L19 18" />
							</svg>
						</div>
					}
				>
					<img
						src={images[activeImageIndex()]?.url}
						alt={images[activeImageIndex()]?.alt}
						loading="lazy"
						class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
					/>
				</Show>

				<span class="absolute left-3 top-3">
					<Badge>{typeLabel}</Badge>
				</span>

				{product.featured && <span class="absolute right-3 top-3"><Badge variant="success">{copy.featured}</Badge></span>}
			</div>

			{images.length > 1 && (
				<div class="flex gap-1.5 border-b border-[var(--border)] px-3 py-2" aria-label={`${product.name} ${copy.images}`}>
					<For each={images}>
						{(image, index) => (
							<button
								type="button"
								class={`h-9 w-9 overflow-hidden rounded-lg border bg-[var(--surface-sunken)] transition hover:border-[var(--accent)] ${index() === activeImageIndex() ? "border-[var(--accent)]" : "border-[var(--border)]"}`}
								onClick={() => setActiveImageIndex(index())}
								aria-label={`${copy.showImage} ${index() + 1}: ${product.name}`}
							>
								<img src={image.url} alt="" loading="lazy" class="h-full w-full object-cover" />
							</button>
						)}
					</For>
				</div>
			)}

			<div class="flex flex-1 flex-col p-4">
				<div class="flex items-start justify-between gap-3">
					<h2 class="line-clamp-2 text-base font-bold leading-snug text-[var(--text)]">{product.name}</h2>
					<p class="shrink-0 text-base font-black text-[var(--text)]">{product.priceLabel}</p>
				</div>

				<p class="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[var(--text-muted)]">{product.description ?? copy.fallback}</p>

				<form method="get" action="/api/billing/checkout" class="mt-auto pt-4">
					<input type="hidden" name="metadata" value={metadataValue} />
					<input type="hidden" name="successUrl" value={translatePath("success", lang)} />
					{product.checkoutProductIds.map((productId) => (
						<input type="hidden" name="products" value={productId} />
					))}
					{product.seatBased && <input type="hidden" name="seats" value="1" />}
					<Button type="submit" size="sm" fullWidth>
						{typeof product.metadata.cta === "string" ? product.ctaLabel : copy.buy}
					</Button>
				</form>
			</div>
		</article>
	);
}

export default ProductCard;
